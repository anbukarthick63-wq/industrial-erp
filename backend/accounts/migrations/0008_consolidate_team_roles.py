from django.db import migrations


BUSINESS_MODULES = ("masters", "purchasing", "inventory", "production", "sales")


def sync_permissions(RolePermission, role, permissions):
    permission_ids = {permission.id for permission in permissions}
    role.permissions.set(permissions)
    role.role_permissions.exclude(permission_id__in=permission_ids).delete()
    existing_ids = set(role.role_permissions.values_list("permission_id", flat=True))
    RolePermission.objects.bulk_create(
        [
            RolePermission(role=role, permission=permission)
            for permission in permissions
            if permission.id not in existing_ids
        ],
        ignore_conflicts=True,
    )


def consolidate_roles(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Permission = apps.get_model("accounts", "Permission")
    RolePermission = apps.get_model("accounts", "RolePermission")
    User = apps.get_model("accounts", "User")

    administrator = Role.objects.filter(name="Administrator").first()
    duplicate_admin = Role.objects.filter(name="Admin").first()
    if administrator is None and duplicate_admin is not None:
        duplicate_admin.name = "Administrator"
        duplicate_admin.save(update_fields=["name"])
        administrator = duplicate_admin
        duplicate_admin = None

    if administrator is None:
        administrator = Role.objects.create(
            name="Administrator",
            description="Full CRUD access for the system administrator.",
            is_active=True,
        )

    if duplicate_admin is not None:
        User.objects.filter(role_id=duplicate_admin.id).update(role_id=administrator.id)
        duplicate_admin.delete()

    administrator.name = "Admin"
    administrator.description = "Full CRUD access for the system administrator."
    administrator.is_active = True
    administrator.save(update_fields=["name", "description", "is_active"])

    senior_manager, _ = Role.objects.get_or_create(
        name="Senior Manager",
        defaults={
            "description": "View and edit access to business modules; no create or delete.",
            "is_active": True,
        },
    )
    senior_manager.description = (
        "View and edit access to business modules; no create or delete."
    )
    senior_manager.is_active = True
    senior_manager.save(update_fields=["description", "is_active"])

    employee, _ = Role.objects.get_or_create(
        name="Employee",
        defaults={
            "description": "View-only access to business modules.",
            "is_active": True,
        },
    )
    employee.description = "View-only access to business modules."
    employee.is_active = True
    employee.save(update_fields=["description", "is_active"])

    sync_permissions(
        RolePermission,
        administrator,
        list(Permission.objects.filter(is_active=True)),
    )
    senior_codes = [
        f"{module}.{action}"
        for module in BUSINESS_MODULES
        for action in ("view", "edit")
    ]
    sync_permissions(
        RolePermission,
        senior_manager,
        list(Permission.objects.filter(is_active=True, code__in=senior_codes)),
    )
    employee_codes = [f"{module}.view" for module in BUSINESS_MODULES]
    sync_permissions(
        RolePermission,
        employee,
        list(Permission.objects.filter(is_active=True, code__in=employee_codes)),
    )

    for username, role in (
        ("anbu_admin", administrator),
        ("Aruna", senior_manager),
        ("Bhavya", employee),
        ("Revathi", employee),
        ("Dhatchana", employee),
    ):
        User.objects.filter(username__iexact=username).update(role_id=role.id)

    User.objects.filter(username__iexact="admin").update(
        role_id=None,
        is_active=False,
        is_staff=False,
        is_superuser=False,
    )

    Role.objects.exclude(
        name__in=("Admin", "Senior Manager", "Employee")
    ).delete()


class Migration(migrations.Migration):
    dependencies = [("accounts", "0007_assign_team_access_roles")]

    operations = [
        migrations.RunPython(consolidate_roles, migrations.RunPython.noop)
    ]
