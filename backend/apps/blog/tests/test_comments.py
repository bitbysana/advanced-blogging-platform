from ..models import Comment
from constants import POST_DRAFT
from .base import BlogTestCase, create_post, create_user


class CommentTests(BlogTestCase):
    def setUp(self):
        super().setUp()
        self.post = create_post(self.author)
        self.url = f"/api/posts/{self.post.slug}/comments/"

    def add(self, body="Nice.", **kwargs):
        return self.client.post(self.url, {"body": body, **kwargs}, format="json")

    def test_reading_is_public_but_writing_is_not(self):
        self.assertEqual(self.client.get(self.url).status_code, 200)
        self.assertEqual(self.add().status_code, 401)

    def test_comments_need_text(self):
        self.sign_in(self.reader)

        self.assertEqual(self.add("   ").status_code, 400)
        self.assertEqual(self.add("x" * 2001).status_code, 400)

    def test_replies_are_kept_one_level_deep(self):
        self.sign_in(self.reader)
        root = self.add("Root").data["id"]
        reply = self.add("Reply", parent=root).data
        nested = self.add("Nested", parent=reply["id"]).data

        self.assertEqual(nested["parent"], root)

        results = self.client.get(self.url).data["results"]
        self.assertEqual(len(results), 1)
        self.assertEqual([item["body"] for item in results[0]["replies"]], ["Reply", "Nested"])

    def test_reply_must_belong_to_the_same_post(self):
        other = create_post(self.author, "Other").comments.create(author=self.author, body="Hi")
        self.sign_in(self.reader)

        self.assertEqual(self.add(parent=other.pk).status_code, 400)

    def test_drafts_have_no_comments(self):
        draft = create_post(self.author, "Draft", status=POST_DRAFT)
        self.sign_in(self.author)
        response = self.client.post(f"/api/posts/{draft.slug}/comments/", {"body": "Hi"})

        self.assertEqual(response.status_code, 404)

    def test_only_the_writer_can_edit(self):
        comment = self.post.comments.create(author=self.reader, body="Mine")
        url = f"/api/comments/{comment.pk}/"

        self.sign_in(self.author)
        self.assertEqual(self.client.patch(url, {"body": "Changed"}).status_code, 403)

        self.sign_in(self.reader)
        response = self.client.patch(url, {"body": "Changed", "parent": comment.pk})
        self.assertEqual(response.data["body"], "Changed")
        self.assertTrue(response.data["is_edited"])
        self.assertIsNone(response.data["parent"])

    def test_delete_permissions(self):
        stranger = create_user("stranger")
        moderator = create_user("moderator", is_staff=True)
        cases = [(stranger, 403), (self.reader, 204), (self.author, 204), (moderator, 204)]

        for user, expected in cases:
            with self.subTest(user.username):
                comment = self.post.comments.create(author=self.reader, body="Hello")
                self.sign_in(user)
                response = self.client.delete(f"/api/comments/{comment.pk}/")
                self.assertEqual(response.status_code, expected)

    def test_deleting_a_comment_keeps_its_replies(self):
        root = self.post.comments.create(author=self.reader, body="Secret")
        reply = self.post.comments.create(author=self.author, body="Reply", parent=root)

        self.sign_in(self.reader)
        self.client.delete(f"/api/comments/{root.pk}/")
        shown = self.client.get(self.url).data["results"][0]

        self.assertTrue(shown["is_removed"])
        self.assertIsNone(shown["author"])
        self.assertEqual(shown["body"], "")
        self.assertEqual(len(shown["replies"]), 1)

        self.sign_in(self.author)
        self.client.delete(f"/api/comments/{reply.pk}/")
        self.assertFalse(Comment.objects.exists())

    def test_comments_are_throttled_but_reading_is_not(self):
        self.sign_in(self.reader)
        codes = [self.add(f"Comment {index}").status_code for index in range(13)]

        self.assertEqual(codes, [201] * 12 + [429])
        self.assertEqual(self.client.get(self.url).status_code, 200)

    def test_pages_do_not_shift_when_comments_arrive(self):
        for index in range(25):
            self.post.comments.create(author=self.reader, body=f"Comment {index}")

        first = self.client.get(self.url).data
        self.post.comments.create(author=self.reader, body="Late")
        second = self.client.get(first["next"]).data
        bodies = [item["body"] for item in first["results"] + second["results"]]

        self.assertEqual(bodies, [f"Comment {index}" for index in range(24, -1, -1)])
