from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class Role(models.Model):
    """roles: id, name, description, is_active  (Aruna idhai extend pannuvaanga)"""
    name = models.CharField(max_length=50, unique=True)
    description = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "roles"

    def __str__(self):
        return self.name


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