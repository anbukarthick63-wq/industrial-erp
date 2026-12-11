from rest_framework.permissions import BasePermission


class HasRolePermission(BasePermission):
    """Enforce view/create/edit/delete permissions, with manage as a legacy grant."""

    view_actions = {"list", "retrieve", "metadata", "options"}
    action_permissions = {
        "create": "create",
        "update": "edit",
        "partial_update": "edit",
        "destroy": "delete",
    }

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_active and user.is_superuser:
            return True

        module = getattr(view, "permission_module", None)
        if not module:
            return False

        action = getattr(view, "action", None)
        read_action = action in self.view_actions or request.method in ("GET", "HEAD", "OPTIONS")
        operation = "view" if read_action else self.action_permissions.get(action)
        if operation is None:
            return False

        return user.role_id and user.role.permissions.filter(
            is_active=True,
            code__in=[f"{module}.{operation}", f"{module}.manage"],
        ).exists()
