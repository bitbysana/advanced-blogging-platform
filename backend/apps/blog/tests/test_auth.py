from django.conf import settings
from django.test import override_settings

from .base import PASSWORD, BlogTestCase

NO_PROXIES = {**settings.REST_FRAMEWORK, "NUM_PROXIES": 0}


class AuthTests(BlogTestCase):
    def login(self, email="reader@example.com", password=PASSWORD):
        return self.client.post("/api/auth/login/", {"email": email, "password": password})

    def use_token(self, token):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def register(self, **changes):
        details = {
            "email": "New.Writer@Example.com",
            "username": "new_writer",
            "first_name": "New",
            "password": "paper-lantern-77",
            **changes,
        }

        return self.client.post("/api/auth/register/", details)

    def test_register_signs_the_user_in(self):
        response = self.register()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["user"]["email"], "new.writer@example.com")
        self.assertNotIn("password", response.data["user"])

        self.use_token(response.data["access"])
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)

    def test_register_rejects_bad_details(self):
        cases = [
            ("email", {"email": "READER@example.com"}),
            ("username", {"username": "reader"}),
            ("username", {"username": "Not Valid"}),
            ("password", {"password": "12345678"}),
            ("password", {"password": "new_writer"}),
        ]

        for field, change in cases:
            with self.subTest(change):
                response = self.register(**change)
                self.assertEqual(response.status_code, 400)
                self.assertIn(field, response.data["data"])

    def test_register_cannot_grant_staff_access(self):
        response = self.register(is_staff=True, is_superuser=True)
        self.assertFalse(response.data["user"]["is_staff"])

    def test_login_ignores_email_case(self):
        self.assertEqual(self.login("Reader@Example.com").status_code, 200)

    def test_login_failure_does_not_reveal_accounts(self):
        wrong = self.login(password="wrong")
        missing = self.login(email="nobody@example.com")

        self.assertEqual(wrong.status_code, 401)
        self.assertEqual(wrong.data, missing.data)

    def test_inactive_user_cannot_login(self):
        self.reader.is_active = False
        self.reader.save()
        self.assertEqual(self.login().status_code, 401)

    @override_settings(REST_FRAMEWORK=NO_PROXIES)
    def test_login_is_throttled_even_with_spoofed_addresses(self):
        for index in range(10):
            self.client.post(
                "/api/auth/login/",
                {"email": "reader@example.com", "password": "wrong"},
                HTTP_X_FORWARDED_FOR=f"10.0.0.{index}",
            )

        response = self.login()
        self.assertEqual(response.status_code, 429)
        self.assertIn("Retry-After", response.headers)

    def test_refresh_rotates_and_blacklists(self):
        refresh = self.login().data["refresh"]
        first = self.client.post("/api/auth/refresh/", {"refresh": refresh})
        second = self.client.post("/api/auth/refresh/", {"refresh": refresh})

        self.assertEqual(first.status_code, 200)
        self.assertNotEqual(first.data["refresh"], refresh)
        self.assertEqual(second.status_code, 401)

    def test_logout_ends_the_refresh_token(self):
        refresh = self.login().data["refresh"]
        logout = self.client.post("/api/auth/logout/", {"refresh": refresh})
        reuse = self.client.post("/api/auth/refresh/", {"refresh": refresh})

        self.assertEqual(logout.status_code, 204)
        self.assertEqual(reuse.status_code, 401)

    def test_password_change_revokes_old_tokens(self):
        session = self.login().data
        self.use_token(session["access"])

        response = self.client.post(
            "/api/auth/change-password/",
            {"old_password": PASSWORD, "new_password": "copper-meadow-19"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

        self.client.credentials()
        old = self.client.post("/api/auth/refresh/", {"refresh": session["refresh"]})
        self.assertEqual(old.status_code, 401)

        self.use_token(response.data["access"])
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)

    def test_password_change_needs_the_current_password(self):
        self.sign_in(self.reader)
        response = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "wrong", "new_password": "copper-meadow-19"},
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("old_password", response.data["data"])

    def test_profile_update_protects_private_fields(self):
        self.sign_in(self.reader)
        response = self.client.patch(
            "/api/auth/me/",
            {"bio": "Reads slowly.", "email": "other@example.com", "is_staff": True},
        )

        self.assertEqual(response.data["bio"], "Reads slowly.")
        self.assertEqual(response.data["email"], "reader@example.com")
        self.assertFalse(response.data["is_staff"])

    def test_author_page_hides_the_email(self):
        response = self.client.get("/api/authors/author/")

        self.assertEqual(response.status_code, 200)
        self.assertNotIn("email", response.data)
