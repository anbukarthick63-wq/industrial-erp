from core.views import SoftDeleteModelViewSet
from .models import User, Role, Permission, RolePermission
from .serializers import (
    UserSerializer,
    RoleSerializer,
    PermissionSerializer,
    RolePermissionSerializer,
)
from rest_framework import filters, viewsets
from rest_framework.permissions import IsAuthenticated
from core.permissions import HasRolePermission


class AccountViewSet(SoftDeleteModelViewSet):
    """Shared list filtering for account and access-control records."""
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    ordering = ["id"]

    def get_queryset(self):
        queryset = super().get_queryset()
        active = self.request.query_params.get("is_active")
        if active in ("true", "false"):
            queryset = queryset.filter(is_active=(active == "true"))
        return queryset


class UserViewSet(AccountViewSet):
    queryset = User.objects.all().order_by("id")
    serializer_class = UserSerializer
    search_fields = ["username", "first_name", "last_name", "email", "employee_code"]
    ordering_fields = ["id", "username", "first_name", "last_name"]
    permission_classes = [IsAuthenticated, HasRolePermission]
    permission_module = "accounts.user"

    def perform_create(self, serializer):          # User-ku created_by illa
        self._audit("CREATE", serializer.save())


class RoleViewSet(AccountViewSet):
    queryset = Role.objects.prefetch_related("permissions").all().order_by("id")
    serializer_class = RoleSerializer
    search_fields = ["name", "description"]
    ordering_fields = ["id", "name"]
    permission_classes = [IsAuthenticated, HasRolePermission]
    permission_module = "accounts.role"

    def perform_create(self, serializer):
        self._audit("CREATE", serializer.save())


class PermissionViewSet(AccountViewSet):
    queryset = Permission.objects.all()
    serializer_class = PermissionSerializer
    search_fields = ["code", "name", "module", "description"]
    ordering_fields = ["id", "code", "name", "module"]
    permission_classes = [IsAuthenticated, HasRolePermission]
    permission_module = "accounts.permission"

    def perform_create(self, serializer):
        self._audit("CREATE", serializer.save())


class RolePermissionViewSet(viewsets.ModelViewSet):
    queryset = RolePermission.objects.select_related("role", "permission").all().order_by("id")
    serializer_class = RolePermissionSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["role__name", "permission__code", "permission__name"]
    permission_classes = [IsAuthenticated, HasRolePermission]
    permission_module = "accounts.role_permission"
