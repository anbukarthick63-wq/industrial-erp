from django.conf import settings
from django.db import models


class BaseModel(models.Model):
    """Ella master/transaction models-um idhai extend pannanum."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                   on_delete=models.SET_NULL, related_name="+")
    is_active = models.BooleanField(default=True)   # delete = deactivate

    class Meta:
        abstract = True


class AuditLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    action = models.CharField(max_length=30)        # CREATE / UPDATE / DEACTIVATE / VOID / LOGIN ...
    model = models.CharField(max_length=100)
    object_id = models.CharField(max_length=50, blank=True)
    reason = models.CharField(max_length=255, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]
