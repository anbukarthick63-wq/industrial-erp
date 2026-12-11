from django.db import migrations, models
import django.db.models.deletion


def repair_legacy_account_schema(apps, schema_editor):
    connection = schema_editor.connection
    Role = apps.get_model("accounts", "Role")
    User = apps.get_model("accounts", "User")
    role_permissions = Role._meta.get_field("permissions").remote_field.through

    def rename_table(model, old_name, new_name):
        tables = set(connection.introspection.table_names())
        if old_name in tables and new_name in tables:
            raise RuntimeError(
                f"Both {old_name} and {new_name} exist; refusing to merge tables automatically."
            )
        if old_name in tables:
            schema_editor.alter_db_table(model, old_name, new_name)

    rename_table(Role, "accounts_role", Role._meta.db_table)
    rename_table(User, "accounts_user", User._meta.db_table)
    rename_table(role_permissions, "accounts_role_permissions", role_permissions._meta.db_table)

    tables = set(connection.introspection.table_names())
    partial_mapping_table = "accounts_rolepermission"
    if partial_mapping_table in tables:
        quoted_table = connection.ops.quote_name(partial_mapping_table)
        with connection.cursor() as cursor:
            cursor.execute(f"SELECT COUNT(*) FROM {quoted_table}")
            row_count = cursor.fetchone()[0]
        if row_count:
            raise RuntimeError(
                f"{partial_mapping_table} contains data; refusing to drop it automatically."
            )
        schema_editor.execute(f"DROP TABLE {quoted_table}")

    user_table = connection.ops.quote_name(User._meta.db_table)
    columns = {
        column.name
        for column in connection.introspection.get_table_description(
            connection.cursor(), User._meta.db_table
        )
    }

    if "password_hash" not in columns and "password" in columns:
        schema_editor.execute(
            f"ALTER TABLE {user_table} RENAME COLUMN "
            f"{connection.ops.quote_name('password')} TO "
            f"{connection.ops.quote_name('password_hash')}"
        )
        columns.remove("password")
        columns.add("password_hash")

    if "name" not in columns:
        name_field = User._meta.get_field("name").clone()
        name_field.set_attributes_from_name("name")
        name_field.model = User
        name_field.default = ""
        schema_editor.add_field(User, name_field)
    if "created_at" not in columns:
        schema_editor.add_field(User, User._meta.get_field("created_at"))


def sync_rolepermission_rows(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    RolePermission = apps.get_model("accounts", "RolePermission")
    relation_model = Role._meta.get_field("permissions").remote_field.through
    database = schema_editor.connection.alias
    mappings = relation_model.objects.using(database).values_list(
        "role_id", "permission_id"
    )
    RolePermission.objects.using(database).bulk_create(
        [
            RolePermission(role_id=role_id, permission_id=permission_id)
            for role_id, permission_id in mappings.iterator()
        ],
        ignore_conflicts=True,
    )


class Migration(migrations.Migration):

    atomic = False

    dependencies = [
        ("accounts", "0002_role_permissions"),
    ]

    operations = [
        migrations.RunPython(repair_legacy_account_schema, migrations.RunPython.noop),
        migrations.CreateModel(
            name="RolePermission",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("permission", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="role_permissions", to="accounts.permission")),
                ("role", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="role_permissions", to="accounts.role")),
            ],
            options={"unique_together": {("role", "permission")}},
        ),
        migrations.RunPython(sync_rolepermission_rows, migrations.RunPython.noop),
    ]
