from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class Role(models.Model):
    """A named set of permissions that can be assigned to users."""
    name = models.CharField(max_length=50, unique=True)
    description = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)
    permissions = models.ManyToManyField("Permission", blank=True, related_name="roles")

    class Meta:
        db_table = "roles"

    def __str__(self):
        return self.name


class Permission(models.Model):
    """An application-level capability, such as purchasing.order.create."""
    code = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=100)
    module = models.CharField(max_length=50)
    description = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["module", "code"]

    def __str__(self):
        return self.code


class RolePermission(models.Model):
    """Explicit role-permission assignment with a unique mapping."""
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name="role_permissions")
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name="role_permissions")

    class Meta:
        unique_together = ("role", "permission")

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.role.permissions.add(self.permission)

    def delete(self, *args, **kwargs):
        role = self.role
        permission = self.permission
        result = super().delete(*args, **kwargs)
        role.permissions.remove(permission)
        return result

    def __str__(self):
        return f"{self.role.name}: {self.permission.code}"


class User(AbstractUser):
    """users: id, name, email, password_hash, role_id, is_active, created_at"""
    name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)
    password = models.CharField("password", max_length=128, db_column="password_hash")  # hashed
    phone = models.CharField(max_length=20, blank=True)
    employee_code = models.CharField(max_length=30, blank=True)
    role = models.ForeignKey(Role, null=True, blank=True, on_delete=models.SET_NULL, related_name="users")
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    # is_active = AbstractUser-la irukku (deactivate flag)

    class Meta:
        db_table = "users"


class LoginToken(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="login_tokens")
    jti = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "login_tokens"