from pathlib import Path
from django.core.files.uploadedfile import SimpleUploadedFile

from .base import BlogTestCase, create_post, image_file
from constants import WORDS_PER_MINUTE, UPLOAD_MAX_BYTES

ATTACKS = [
    "<script>alert(1)</script>",
    '<img src="x" onerror="alert(1)">',
    "[link](javascript:alert(1))",
    '<a href="data:text/html,<script>alert(1)</script>">link</a>',
    '<iframe src="https://example.com"></iframe>',
    '<svg onload="alert(1)"></svg>',
    '<p style="position:fixed">over</p>',
    '<form action="/x"><input name="a"></form>',
]

FORBIDDEN = [
    "<script",
    "onerror",
    "onload",
    "javascript:",
    "data:",
    "<iframe",
    "<svg",
    "style=",
    "<form",
    "<input",
]


class ContentTests(BlogTestCase):
    def assertSafe(self, value):
        for fragment in FORBIDDEN:
            self.assertNotIn(fragment, value)

    def test_post_and_comment_html_is_sanitised(self):
        self.sign_in(self.author)
        post = create_post(self.author)

        for attack in ATTACKS:
            with self.subTest(attack):
                changed = self.client.patch(f"/api/posts/{post.slug}/", {"body": f"Hi {attack}"})
                preview = self.client.post("/api/preview/", {"body": attack})
                comment = post.comments.create(author=self.author, body=f"Hi {attack}")

                self.assertSafe(changed.data["body_html"])
                self.assertSafe(changed.data["summary"])
                self.assertSafe(preview.data["body_html"])
                self.assertSafe(comment.body_html)

    def test_markdown_is_rendered(self):
        body = "# Title\n\n**Bold** and [site](https://example.com)\n\n- one\n- two"
        post = create_post(self.author, body=body)

        self.assertIn("<h2>Title</h2>", post.body_html)
        self.assertIn("<strong>Bold</strong>", post.body_html)
        self.assertIn("<li>one</li>", post.body_html)
        self.assertIn('rel="nofollow noopener noreferrer"', post.body_html)
        self.assertEqual(post.summary, "Bold and site")

    def test_comments_cannot_contain_images_or_headings(self):
        body = "# Big\n\n![x](https://example.com/x)"
        comment = create_post(self.author).comments.create(author=self.reader, body=body)

        self.assertNotIn("<h", comment.body_html)
        self.assertNotIn("<img", comment.body_html)

    def test_reading_time(self):
        long_body = "word " * (WORDS_PER_MINUTE * 3)

        self.assertEqual(create_post(self.author, body="short").reading_minutes, 1)
        self.assertEqual(create_post(self.author, body=long_body).reading_minutes, 3)


class UploadTests(BlogTestCase):
    def setUp(self):
        super().setUp()
        self.post = create_post(self.author)
        self.url = f"/api/posts/{self.post.slug}/cover/"
        self.sign_in(self.author)

    def upload(self, file):
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post(self.url, {"image": file}, format="multipart")

    def cover_path(self):
        self.post.refresh_from_db()
        return Path(self.post.cover.path)

    def test_cover_is_converted_and_the_old_file_removed(self):
        self.assertEqual(self.upload(image_file((2400, 1200))).status_code, 200)
        first = self.cover_path()
        self.assertEqual(first.suffix, ".webp")
        self.assertEqual(self.post.cover.width, 1600)

        self.upload(image_file())
        second = self.cover_path()
        self.assertFalse(first.exists())
        self.assertTrue(second.exists())

        with self.captureOnCommitCallbacks(execute=True):
            self.client.delete(f"/api/posts/{self.post.slug}/")

        self.assertFalse(second.exists())

    def test_bad_uploads_are_rejected(self):
        files = [
            SimpleUploadedFile("page.png", b"<html><script>alert(1)</script></html>"),
            SimpleUploadedFile("logo.svg", b"<svg xmlns='http://www.w3.org/2000/svg'/>"),
            SimpleUploadedFile("large.png", b"0" * (UPLOAD_MAX_BYTES + 1)),
            image_file(image_format="GIF", name="moving.gif"),
        ]

        for file in files:
            with self.subTest(file.name):
                response = self.upload(file)
                self.assertEqual(response.status_code, 400)
                self.assertIn("image", response.data["data"])

        self.assertEqual(self.client.post(self.url, {}, format="multipart").status_code, 400)

    def test_avatar_can_be_added_and_removed(self):
        url = "/api/auth/me/avatar/"
        added = self.client.post(url, {"image": image_file()}, format="multipart")
        self.assertIn("/media/avatars/", added.data["avatar"])

        removed = self.client.delete(url)
        self.assertIsNone(removed.data["avatar"])
