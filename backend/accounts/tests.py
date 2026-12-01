
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

User = get_user_model()


class AuthenticationTests(APITestCase):

    def test_user_registration(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "username": "nav_test",
                "email": "navtest@example.com",
                "password": "StrongTestPass123!"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username="nav_test").exists())

    def test_password_is_hashed(self):
        user = User.objects.create_user(
            username="hash_test",
            email="hash@example.com",
            password="StrongTestPass123!"
        )

        self.assertNotEqual(user.password, "StrongTestPass123!")
        self.assertTrue(user.check_password("StrongTestPass123!"))

    def test_user_login(self):
        User.objects.create_user(
            username="login_test",
            email="login@example.com",
            password="StrongTestPass123!"
        )

        response = self.client.post(
            "/api/auth/login/",
            {
                "username": "login_test",
                "password": "StrongTestPass123!"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_with_wrong_password_fails(self):
        User.objects.create_user(
            username="wrong_pass_test",
            email="wrong@example.com",
            password="StrongTestPass123!"
        )

        response = self.client.post(
            "/api/auth/login/",
            {
                "username": "wrong_pass_test",
                "password": "WrongPassword123!"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
