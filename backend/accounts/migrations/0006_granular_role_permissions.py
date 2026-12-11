from django.db import migrations


MODULES = {
    "accounts.user": "Users",
    "accounts.role": "Roles",
    "accounts.permission": "Permissions",
    "accounts.role_permission": "Role Permissions",
    "masters": "Master Data",
    "purchasing": "Purchasing",
    "inventory": "Inventory",
    "production": "Production",
    "sales": "Sales",
}


def sync_role_permissions(RolePermission, role, permissions):
    permission_ids = {permission.id for permission in permissions}
    role.permissions.set(permissions)
    role.role_permissions.exclude(permission_id__in=permission_ids).delete()
    existing_ids = set(
        role.role_permissions.values_list("permission_id", flat=True)
    )
    RolePermission.objects.bulk_create(
        [
            RolePermission(role=role, permission=permission)
            for permission in permissions
            if permission.id not in existing_ids
        ],
        ignore_conflicts=True,
    )


def add_granular_permissions(apps, schema_editor):
    Permission = apps.get_model("accounts", "Permission")
    Role = apps.get_model("accounts", "Role")
    RolePermission = apps.get_model("accounts", "RolePermission")

    for module, label in MODULES.items():
        for action in ("view", "create", "edit", "delete"):
            Permission.objects.update_or_create(
                code=f"{module}.{action}",
                defaults={
                    "name": f"{action.title()} {label}",
                    "module": "accounts" if module.startswith("accounts.") else module,
                    "is_active": True,
                },
            )
        Permission.objects.filter(code=f"{module}.manage").update(
            name=f"Manage {label}"
        )

    administrator = Role.objects.filter(name="Administrator").first()
    if administrator:
        sync_role_permissions(
            RolePermission,
            administrator,
            list(Permission.objects.filter(is_active=True)),
        )

    employee = Role.objects.filter(name="Employee").first()
    if employee:
        sync_role_permissions(
            RolePermission,
            employee,
            list(Permission.objects.filter(is_active=True, code__endswith=".view")),
        )

    senior_manager = Role.objects.filter(name="Senior Manager").first()
    if senior_manager:
        business_modules = ("masters", "purchasing", "inventory", "production", "sales")
        allowed_codes = [
            f"{module}.{action}"
            for module in business_modules
            for action in ("view", "edit")
        ]
        sync_role_permissions(
            RolePermission,
            senior_manager,
            list(Permission.objects.filter(is_active=True, code__in=allowed_codes)),
        )


class Migration(migrations.Migration):
    dependencies = [("accounts", "0005_role_permissions")]

    operations = [migrations.RunPython(add_granular_permissions, migrations.RunPython.noop)]
