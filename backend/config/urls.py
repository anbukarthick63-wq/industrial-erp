from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls_auth")),       # Bhavya: login/logout
    path("api/", include("accounts.urls")),                 # users (Anbu), roles (Aruna)
    path("api/masters/", include("masters.urls")),          # M1 Anbu
    path("api/purchasing/", include("purchasing.urls")),    # M2 Aruna
    path("api/inventory/", include("inventory.urls")),      # M3 Bhavya
    path("api/production/", include("production.urls")),    # M4 Dhatcha
    path("api/sales/", include("sales.urls")),              # M5 Revathi
]
