from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.serializers import (
    TokenObtainPairSerializer,
    TokenRefreshSerializer,
)
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .authentication import LoginTokenJWTAuthentication
from .models import LoginToken
from .serializers import UserSerializer


class LoginTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        if user.is_superuser:
            permissions = ["*"]
        elif user.role_id:
            permissions = list(
                user.role.permissions.filter(is_active=True).values_list("code", flat=True)
            )
        else:
            permissions = []
        token["role"] = user.role.name if user.role_id else None
        token["permissions"] = permissions
        token["username"] = user.username
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        refresh = RefreshToken(data["refresh"])
        login_token = LoginToken.objects.create(
            user=self.user,
            jti=str(refresh["jti"]),
        )
        refresh["token_number"] = login_token.pk
        data["refresh"] = str(refresh)
        data["access"] = str(refresh.access_token)
        data["token_number"] = login_token.pk
        return data


class LoginTokenRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        refresh = self.token_class(attrs["refresh"])
        token_number = refresh.get("token_number")
        if not token_number or not LoginToken.objects.filter(
            pk=token_number,
            user_id=refresh.get("user_id"),
            jti=str(refresh["jti"]),
            revoked_at__isnull=True,
        ).exists():
            raise InvalidToken("This login token has been revoked or is invalid.")
        return data


class LoginTokenObtainPairView(TokenObtainPairView):
    serializer_class = LoginTokenObtainPairSerializer


class LoginTokenRefreshView(TokenRefreshView):
    serializer_class = LoginTokenRefreshSerializer


class LogoutView(APIView):
    authentication_classes = [LoginTokenJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        token_number = request.auth.get("token_number")
        LoginToken.objects.filter(
            pk=token_number,
            user=request.user,
            revoked_at__isnull=True,
        ).update(revoked_at=timezone.now())
        return Response({"detail": "Logged out.", "token_number": token_number})


class CurrentUserView(APIView):
    authentication_classes = [LoginTokenJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        data = UserSerializer(user).data
        if user.is_superuser:
            data["permissions"] = ["*"]
        elif user.role_id:
            data["permissions"] = list(
                user.role.permissions.filter(is_active=True).values_list("code", flat=True)
            )
        else:
            data["permissions"] = []
        return Response(data)
