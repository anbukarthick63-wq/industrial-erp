from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import LoginToken


class LoginTokenJWTAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        token_number = validated_token.get("token_number")
        if not token_number or not LoginToken.objects.filter(
            pk=token_number,
            user=user,
            revoked_at__isnull=True,
        ).exists():
            raise AuthenticationFailed("This login token has been revoked or is invalid.")
        return user
