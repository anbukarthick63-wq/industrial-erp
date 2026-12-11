from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from .models import User, Role, Permission, RolePermission


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=6)
    role_name = serializers.CharField(source="role.name", read_only=True, allow_null=True)
    role = serializers.PrimaryKeyRelatedField(
        queryset=Role.objects.filter(is_active=True), allow_null=True, required=False
    )
    role_id = serializers.PrimaryKeyRelatedField(
        source="role",
        queryset=Role.objects.filter(is_active=True),
        allow_null=True,
        required=False,
    )
    user_id = serializers.IntegerField(source="id", read_only=True)
    email = serializers.EmailField(
        validators=[UniqueValidator(queryset=User.objects.all())]
    )

    class Meta:
        model = User
        fields = [
            "id", "user_id", "name", "username", "first_name", "last_name",
            "email", "phone", "employee_code", "role", "role_id", "role_name",
            "is_active", "created_at", "password",
        ]
        read_only_fields = ["created_at"]
        extra_kwargs = {
            "name": {"required": True},
            "email": {"required": True},
        }

    def create(self, validated):
        pwd = validated.pop("password", None)
        if not pwd:
            raise serializers.ValidationError({"password": "Password required"})
        user = User(**validated)
        user.set_password(pwd)
        user.save()
        return user

    def update(self, instance, validated):
        pwd = validated.pop("password", None)
        for key, value in validated.items():
            setattr(instance, key, value)
        if pwd:
            instance.set_password(pwd)
        instance.save()
        return instance


class PermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Permission
        fields = ["id", "code", "name", "module", "description", "is_active"]


class RoleSerializer(serializers.ModelSerializer):
    permissions = serializers.PrimaryKeyRelatedField(
        queryset=Permission.objects.filter(is_active=True), many=True, required=False
    )
    permission_details = PermissionSerializer(source="permissions", many=True, read_only=True)

    class Meta:
        model = Role
        fields = ["id", "name", "description", "is_active", "permissions", "permission_details"]

    def create(self, validated):
        permissions = validated.pop("permissions", [])
        role = Role.objects.create(**validated)
        role.permissions.set(permissions)
        RolePermission.objects.bulk_create([
            RolePermission(role=role, permission=permission) for permission in permissions
        ], ignore_conflicts=True)
        return role

    def update(self, instance, validated):
        permissions = validated.pop("permissions", None)
        for key, value in validated.items():
            setattr(instance, key, value)
        instance.save()
        if permissions is not None:
            instance.permissions.set(permissions)
            existing_permission_ids = set(
                instance.role_permissions.values_list("permission_id", flat=True)
            )
            new_permission_ids = {permission.id for permission in permissions}
            instance.role_permissions.exclude(permission_id__in=new_permission_ids).delete()
            for permission in permissions:
                if permission.id not in existing_permission_ids:
                    RolePermission.objects.create(role=instance, permission=permission)
        return instance


class RolePermissionSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source="role.name", read_only=True)
    permission_name = serializers.CharField(source="permission.name", read_only=True)
    permission_code = serializers.CharField(source="permission.code", read_only=True)

    class Meta:
        model = RolePermission
        fields = [
            "id", "role", "role_name", "permission", "permission_name",
            "permission_code",
        ]
