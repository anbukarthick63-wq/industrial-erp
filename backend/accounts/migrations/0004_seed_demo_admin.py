from django.db import migrations
from django.contrib.auth.hashers import make_password


def seed_demo_admin(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Permission = apps.get_model("accounts", "Permission")
    RolePermission = apps.get_model("accounts", "RolePermission")
    User = apps.get_model("accounts", "User")

    role, _ = Role.objects.get_or_create(
        name="Administrator",
        defaults={
            "description": "Full access for the project demo",
            "is_active": True,
        },
    )

    permission_codes = [
        ("accounts.user.manage", "Manage Users", "accounts"),
        ("accounts.role.manage", "Manage Roles", "accounts"),
        ("accounts.permission.manage", "Manage Permissions", "accounts"),
        ("masters.manage", "Manage Master Data", "masters"),
    ]

    for code, name, module in permission_codes:
        permission, _ = Permission.objects.get_or_create(
            code=code,
            defaults={
                "name": name,
                "module": module,
                "description": "",
                "is_active": True,
            },
        )
        role.permissions.add(permission)
        RolePermission.objects.get_or_create(role=role, permission=permission)

    user = User.objects.filter(username="admin").first()
    if user is None:
        user = User(
            username="admin",
            email="admin@example.com",
            role_id=role.id,
            is_staff=True,
            is_superuser=True,
            is_active=True,
            password=make_password("Admin@123456"),
        )
        user.save()


def remove_demo_admin(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    Role = apps.get_model("accounts", "Role")
    Permission = apps.get_model("accounts", "Permission")

    User.objects.filter(username="admin").delete()
    Role.objects.filter(name="Administrator").delete()
    Permission.objects.filter(
        code__in=[
            "accounts.user.manage",
            "accounts.role.manage",
            "accounts.permission.manage",
            "masters.manage",
        ]
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0003_rolepermission"),
    ]

    operations = [
        migrations.RunPython(seed_demo_admin, remove_demo_admin),
    ]
