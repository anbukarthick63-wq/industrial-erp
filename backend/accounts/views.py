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
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from core.permissions import HasRolePermission


class AccountTokenSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        permissions = []
        if not user.is_superuser and user.role_id:
            permissions = list(
                user.role.permissions.filter(is_active=True).values_list("code", flat=True)
            )
        elif user.is_superuser:
            permissions = ["*"]

        token["role"] = user.role.name if user.role_id else None
        token["permissions"] = permissions
        token["username"] = user.username
        return token


class AccountTokenView(TokenObtainPairView):
    serializer_class = AccountTokenSerializer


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

    @action(detail=False, methods=["get"])
    def me(self, request):
        user = request.user
        permissions = ["*"] if user.is_superuser else list(
            user.role.permissions.filter(is_active=True).values_list("code", flat=True)
        ) if user.role_id else []
        return Response({
            "id": user.id,
            "username": user.username,
            "name": user.name,
            "role": user.role.name if user.role_id else None,
            "permissions": permissions,
        })
