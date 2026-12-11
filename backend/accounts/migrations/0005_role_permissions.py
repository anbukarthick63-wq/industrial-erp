from django.db import migrations


def seed_roles_and_permissions(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Permission = apps.get_model("accounts", "Permission")
    RolePermission = apps.get_model("accounts", "RolePermission")

    modules = [
        ("accounts.user", "Manage Users", "accounts"),
        ("accounts.role", "Manage Roles", "accounts"),
        ("accounts.permission", "Manage Permissions", "accounts"),
        ("accounts.role_permission", "Manage Role Permissions", "accounts"),
        ("masters", "Manage Master Data", "masters"),
        ("purchasing", "Purchasing", "purchasing"),
        ("inventory", "Inventory", "inventory"),
        ("production", "Production", "production"),
        ("sales", "Sales", "sales"),
    ]

    for base_code, name, module in modules:
        Permission.objects.get_or_create(
            code=f"{base_code}.view",
            defaults={"name": f"View {name}", "module": module, "is_active": True},
        )
        Permission.objects.get_or_create(
            code=f"{base_code}.manage",
            defaults={"name": f"Manage {name}", "module": module, "is_active": True},
        )

    administrator, _ = Role.objects.get_or_create(
        name="Administrator",
        defaults={"description": "Full system access", "is_active": True},
    )
    senior, _ = Role.objects.get_or_create(
        name="Senior Manager",
        defaults={"description": "Full access to assigned ERP modules", "is_active": True},
    )
    employee, _ = Role.objects.get_or_create(
        name="Employee",
        defaults={"description": "View-only access", "is_active": True},
    )

    all_permissions = Permission.objects.filter(is_active=True)
    manage_permissions = all_permissions.filter(code__endswith=".manage")
    view_permissions = all_permissions.filter(code__endswith=".view")

    administrator.permissions.set(all_permissions)
    senior.permissions.set(manage_permissions)
    employee.permissions.set(view_permissions)

    for role in (administrator, senior, employee):
        for permission in role.permissions.all():
            RolePermission.objects.get_or_create(role=role, permission=permission)


def remove_seed(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Role.objects.filter(name__in=["Senior Manager", "Employee"]).delete()


class Migration(migrations.Migration):
    dependencies = [("accounts", "0004_seed_demo_admin")]

    operations = [migrations.RunPython(seed_roles_and_permissions, remove_seed)]
