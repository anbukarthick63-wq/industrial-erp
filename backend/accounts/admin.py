from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Role, Permission


@admin.register(User)
class AccountUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("ERP access", {"fields": ("name", "phone", "employee_code", "role")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("ERP access", {"fields": ("name", "phone", "employee_code", "role")}),
    )
    list_display = UserAdmin.list_display + ("role",)


admin.site.register(Role)
admin.site.register(Permission)
