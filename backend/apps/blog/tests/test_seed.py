from io import StringIO
from django.test import override_settings
from django.core.management import CommandError, call_command

from .base import BlogTestCase
from ..models import Post, Comment


class SeedDemoTests(BlogTestCase):
    @override_settings(DEBUG=True)
    def test_seed_can_run_twice(self):
        call_command("seed_demo", stdout=StringIO())
        counts = Post.objects.count(), Comment.objects.count()

        call_command("seed_demo", stdout=StringIO())
        self.assertEqual((Post.objects.count(), Comment.objects.count()), counts)
        self.assertGreater(Post.objects.published().count(), 9)

    def test_seed_is_refused_outside_development(self):
        with self.assertRaises(CommandError):
            call_command("seed_demo", stdout=StringIO())
