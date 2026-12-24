import shutil
from PIL import Image
from io import BytesIO
from tempfile import mkdtemp
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.core.models import User
from constants import POST_PUBLISHED
from apps.blog.models import Post, Category

PASSWORD = "quiet-harbour-42"


def create_user(username, **kwargs):
    return User.objects.create_user(
        email=f"{username}@example.com",
        password=PASSWORD,
        username=username,
        first_name=username.title(),
        **kwargs,
    )


def create_post(author, title="A First Post", **kwargs):
    kwargs.setdefault("status", POST_PUBLISHED)
    kwargs.setdefault("body", "Some words worth reading.")

    return Post.objects.create(author=author, title=title, **kwargs)


def image_file(size=(64, 48), image_format="PNG", name="cover.png"):
    buffer = BytesIO()
    Image.new("RGB", size, "teal").save(buffer, image_format)

    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")


class BlogTestCase(APITestCase):
    @classmethod
    def setUpClass(cls):
        cls.media_root = mkdtemp()
        cls.media_override = override_settings(MEDIA_ROOT=cls.media_root)
        cls.media_override.enable()
        super().setUpClass()

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        cls.media_override.disable()
        shutil.rmtree(cls.media_root, ignore_errors=True)

    @classmethod
    def setUpTestData(cls):
        cls.author = create_user("author")
        cls.reader = create_user("reader")
        cls.category = Category.objects.create(name="Design", slug="design")

    def setUp(self):
        cache.clear()

    def sign_in(self, user):
        self.client.force_authenticate(user)
