from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APIClient, APITestCase


class LoginTokenLifecycleTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.first_user = user_model.objects.create_user(
            username="first",
            password="test-password-1",
        )
        self.second_user = user_model.objects.create_user(
            username="second",
            password="test-password-2",
        )

    def login(self, username, password):
        return self.client.post(
            "/api/auth/login/",
            {"username": username, "password": password},
            format="json",
        )

    def test_login_numbers_increment_and_logout_revokes_only_that_login(self):
        first_login = self.login("first", "test-password-1")
        second_login = self.login("second", "test-password-2")

        self.assertEqual(first_login.status_code, status.HTTP_200_OK)
        self.assertEqual(second_login.status_code, status.HTTP_200_OK)
        first_number = first_login.data["token_number"]
        second_number = second_login.data["token_number"]
        self.assertEqual(second_number, first_number + 1)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {first_login.data['access']}"
        )
        me_response = self.client.get("/api/auth/me/")
        self.assertEqual(me_response.status_code, status.HTTP_200_OK)
        self.assertEqual(me_response.data["username"], "first")
        self.assertNotIn("password", me_response.data)

        logout_response = self.client.post("/api/auth/logout/", format="json")
        self.assertEqual(logout_response.status_code, status.HTTP_200_OK)
        self.assertEqual(logout_response.data["token_number"], first_number)

        revoked_access_response = self.client.get("/api/auth/me/")
        self.assertEqual(revoked_access_response.status_code, status.HTTP_401_UNAUTHORIZED)

        refresh_response = APIClient().post(
            "/api/auth/refresh/",
            {"refresh": first_login.data["refresh"]},
            format="json",
        )
        self.assertEqual(refresh_response.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {second_login.data['access']}"
        )
        second_logout_response = self.client.post("/api/auth/logout/", format="json")
        self.assertEqual(second_logout_response.status_code, status.HTTP_200_OK)

        third_login = self.login("first", "test-password-1")
        self.assertEqual(third_login.status_code, status.HTTP_200_OK)
        self.assertEqual(third_login.data["token_number"], second_number + 1)
