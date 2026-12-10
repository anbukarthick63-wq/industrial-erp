from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    """A named set of permissions that can be assigned to users."""
    name = models.CharField(max_length=50, unique=True)
    description = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)
    permissions = models.ManyToManyField("Permission", blank=True, related_name="roles")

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
    """Anbu: User model. Login = username + password."""
    phone = models.CharField(max_length=20, blank=True)
    employee_code = models.CharField(max_length=30, blank=True)
    role = models.ForeignKey(Role, null=True, blank=True, on_delete=models.SET_NULL, related_name="users")
    # AbstractUser.is_active = deactivate flag
