from django.urls import path

from .auth_views import (
    LoginTokenObtainPairView,
    LoginTokenRefreshView,
    LogoutView,
    CurrentUserView,
)

urlpatterns = [
    path("login/", LoginTokenObtainPairView.as_view(), name="login"),
    path("refresh/", LoginTokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", CurrentUserView.as_view(), name="current_user"),
]
