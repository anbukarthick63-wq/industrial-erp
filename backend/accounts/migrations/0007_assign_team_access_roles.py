from django.db import migrations


BUSINESS_MODULES = ("masters", "purchasing", "inventory", "production", "sales")
ACCESS_CONTROL_MODULES = (
    "accounts.role",
    "accounts.permission",
    "accounts.role_permission",
)


def set_permissions(RolePermission, role, permissions):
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


def create_roles_and_assign_users(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Permission = apps.get_model("accounts", "Permission")
    RolePermission = apps.get_model("accounts", "RolePermission")
    User = apps.get_model("accounts", "User")

    role_specs = {
        "Aruna - Access Control": {
            "description": "View, create, and edit roles and permissions; no delete access.",
            "codes": [
                f"{module}.{action}"
                for module in ACCESS_CONTROL_MODULES
                for action in ("view", "create", "edit")
            ],
        },
        "Bhavya - Auth Tester": {
            "description": "View-only access to business modules for authentication testing.",
            "codes": [
                f"{module}.view"
                for module in BUSINESS_MODULES
            ],
        },
        "Dhatchana - ERP Viewer": {
            "description": "View-only access to business modules.",
            "codes": [
                f"{module}.view"
                for module in BUSINESS_MODULES
            ],
        },
        "Revathi - QA Viewer": {
            "description": "View-only access to accounts and business modules for testing.",
            "codes": None,
        },
    }

    for role_name, spec in role_specs.items():
        role, _ = Role.objects.get_or_create(
            name=role_name,
            defaults={"description": spec["description"], "is_active": True},
        )
        permissions = (
            Permission.objects.filter(is_active=True, code__endswith=".view")
            if spec["codes"] is None
            else Permission.objects.filter(is_active=True, code__in=spec["codes"])
        )
        set_permissions(RolePermission, role, list(permissions))

    employee = Role.objects.filter(name="Employee").first()
    if employee:
        employee_permissions = Permission.objects.filter(
            is_active=True,
            code__in=[f"{module}.view" for module in BUSINESS_MODULES],
        )
        set_permissions(RolePermission, employee, list(employee_permissions))

    assignments = {
        "Aruna": "Aruna - Access Control",
        "Bhavya": "Bhavya - Auth Tester",
        "Dhatchana": "Dhatchana - ERP Viewer",
        "Revathi": "Revathi - QA Viewer",
    }
    for username, role_name in assignments.items():
        user = User.objects.filter(username__iexact=username).first()
        role = Role.objects.filter(name=role_name).first()
        if user and role and user.role_id is None:
            User.objects.filter(pk=user.pk).update(role_id=role.pk)


def remove_team_assignments(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    User = apps.get_model("accounts", "User")
    role_names = [
        "Aruna - Access Control",
        "Bhavya - Auth Tester",
        "Dhatchana - ERP Viewer",
        "Revathi - QA Viewer",
    ]
    role_ids = list(Role.objects.filter(name__in=role_names).values_list("id", flat=True))
    User.objects.filter(role_id__in=role_ids).update(role_id=None)
    Role.objects.filter(id__in=role_ids).delete()


class Migration(migrations.Migration):
    dependencies = [("accounts", "0006_granular_role_permissions")]

    operations = [
        migrations.RunPython(create_roles_and_assign_users, remove_team_assignments)
    ]
