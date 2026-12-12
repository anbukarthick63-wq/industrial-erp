from django.urls import reverse
from rest_framework.test import APITestCase

from accounts.models import Permission, Role, User
from masters.models import UOM


class RoleEditWithoutDeleteTests(APITestCase):
    def setUp(self):
        self.role = Role.objects.create(name="Edit only")
        view_permission = Permission.objects.get(code="masters.view")
        edit_permission = Permission.objects.get(code="masters.edit")
        self.role.permissions.set([view_permission, edit_permission])
        self.user = User.objects.create_user(
            username="edit-only-user",
            password="test-password",
            role=self.role,
        )
        self.client.force_authenticate(user=self.user)
        self.uom = UOM.objects.create(code="KG", name="Kilogram")
        self.list_url = reverse("uom-list")
        self.detail_url = reverse("uom-detail", args=[self.uom.pk])

    def test_view_and_edit_allowed_but_create_and_delete_denied(self):
        self.assertEqual(self.client.get(self.list_url).status_code, 200)
        self.assertEqual(
            self.client.patch(self.detail_url, {"name": "Kilograms"}).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(self.list_url, {"code": "LTR", "name": "Litre"}).status_code,
            403,
        )
        self.assertEqual(self.client.delete(self.detail_url).status_code, 403)
