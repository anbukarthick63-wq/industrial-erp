from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    """Aruna idhai extend pannum (permissions M2M, CRUD API). Ippo minimal."""
    name = models.CharField(max_length=50, unique=True)
    description = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class User(AbstractUser):
    """Anbu: User model. Login = username + password."""
    phone = models.CharField(max_length=20, blank=True)
    employee_code = models.CharField(max_length=30, blank=True)
    role = models.ForeignKey(Role, null=True, blank=True, on_delete=models.SET_NULL, related_name="users")
    # AbstractUser.is_active = deactivate flag
