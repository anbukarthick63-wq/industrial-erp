from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .views import AccountTokenView


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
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


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    return Response({"detail": "Logged out"}, status=status.HTTP_200_OK)

urlpatterns = [
    path("login/", AccountTokenView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("me/", me, name="me"),
    path("logout/", logout, name="logout"),
]
