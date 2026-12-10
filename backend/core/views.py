from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import AuditLog


class SoftDeleteModelViewSet(viewsets.ModelViewSet):
    """CRUD + audit log. DELETE call => row delete aagaadhu, is_active=False aagum.
    Reason venum na: DELETE /x/1/?reason=duplicate"""

    def _audit(self, action, obj, reason=""):
        AuditLog.objects.create(user=self.request.user, action=action,
                                model=obj.__class__.__name__, object_id=str(obj.pk), reason=reason)

    def perform_create(self, serializer):
        obj = serializer.save(created_by=self.request.user) if hasattr(serializer.Meta.model, "created_by") \
            else serializer.save()
        self._audit("CREATE", obj)

    def perform_update(self, serializer):
        self._audit("UPDATE", serializer.save())

    def destroy(self, request, *args, **kwargs):
        obj = self.get_object()
        obj.is_active = False
        obj.save(update_fields=["is_active"])
        self._audit("DEACTIVATE", obj, request.query_params.get("reason", ""))
        return Response(status=status.HTTP_204_NO_CONTENT)
