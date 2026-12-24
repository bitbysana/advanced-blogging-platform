from datetime import timedelta
from django.utils import timezone

from ..models import Tag, Post
from .base import BlogTestCase, create_post
from constants import POST_DRAFT, POST_PUBLISHED


class PostTests(BlogTestCase):
    def test_anonymous_users_can_only_read(self):
        post = create_post(self.author)
        url = f"/api/posts/{post.slug}/"

        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.post("/api/posts/", {"title": "Hi"}).status_code, 401)
        self.assertEqual(self.client.patch(url, {"title": "Hi"}).status_code, 401)
        self.assertEqual(self.client.delete(url).status_code, 401)

    def test_create_update_and_delete(self):
        self.sign_in(self.author)
        created = self.client.post(
            "/api/posts/",
            {
                "title": "Drawing With Light",
                "body": "First words.",
                "category": "design",
                "tags": ["Light", "light", "Paper Craft"],
            },
            format="json",
        )

        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.data["status"], POST_DRAFT)
        self.assertEqual(created.data["slug"], "drawing-with-light")
        self.assertEqual([tag["slug"] for tag in created.data["tags"]], ["light", "paper-craft"])
        self.assertIsNone(created.data["published_at"])

        url = f"/api/posts/{created.data['slug']}/"
        published = self.client.patch(url, {"status": POST_PUBLISHED}, format="json")
        self.assertIsNotNone(published.data["published_at"])
        self.assertEqual(len(published.data["tags"]), 2)

        renamed = self.client.patch(url, {"title": "A New Name", "tags": []}, format="json")
        self.assertEqual(renamed.data["slug"], "drawing-with-light")
        self.assertEqual(renamed.data["tags"], [])

        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Post.objects.exists())

    def test_author_cannot_be_forged(self):
        self.sign_in(self.reader)
        details = {"title": "Mine", "author": self.author.pk}
        response = self.client.post("/api/posts/", details, format="json")

        self.assertEqual(response.data["author"]["username"], "reader")

    def test_other_users_cannot_change_a_post(self):
        post = create_post(self.author)
        self.sign_in(self.reader)
        url = f"/api/posts/{post.slug}/"

        self.assertEqual(self.client.patch(url, {"title": "Taken"}).status_code, 403)
        self.assertEqual(self.client.delete(url).status_code, 403)
        self.assertEqual(self.client.delete(f"{url}cover/").status_code, 403)

    def test_drafts_stay_private(self):
        draft = create_post(self.author, status=POST_DRAFT)
        url = f"/api/posts/{draft.slug}/"

        self.assertEqual(self.client.get(url).status_code, 404)

        self.sign_in(self.reader)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.patch(url, {"title": "Taken"}).status_code, 404)
        self.assertEqual(self.client.post(f"{url}like/").status_code, 404)
        self.assertEqual(self.client.get("/api/posts/").data["count"], 0)

        self.sign_in(self.author)
        self.assertEqual(self.client.get(url).status_code, 200)

    def test_publishing_needs_content(self):
        self.sign_in(self.author)
        details = {"title": "Empty", "status": POST_PUBLISHED}
        response = self.client.post("/api/posts/", details, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertIn("body", response.data["data"])

    def test_same_title_gets_its_own_slug(self):
        first = create_post(self.author, "Same Title")
        second = create_post(self.reader, "Same Title")

        self.assertNotEqual(first.slug, second.slug)
        self.assertTrue(second.slug.startswith("same-title-"))

    def test_filters_search_and_sort(self):
        tea = create_post(self.author, "Tea Notes", category=self.category, body="Warm water")
        maps = create_post(self.reader, "Old Maps", body="Paper folds")
        maps.tags.add(Tag.objects.create(name="Travel", slug="travel"))
        tea.likes.create(user=self.reader)
        Post.objects.filter(pk=tea.pk).update(published_at=timezone.now() - timedelta(days=2))

        cases = {
            "category=design": ["tea-notes"],
            "tag=travel": ["old-maps"],
            "author=reader": ["old-maps"],
            "search=warm notes": ["tea-notes"],
            "search=trav": ["old-maps"],
            "search=nothing": [],
            "sort=newest": ["old-maps", "tea-notes"],
            "sort=oldest": ["tea-notes", "old-maps"],
            "sort=popular": ["tea-notes", "old-maps"],
        }

        for query, expected in cases.items():
            with self.subTest(query):
                results = self.client.get(f"/api/posts/?{query}").data["results"]
                self.assertEqual([post["slug"] for post in results], expected)

        self.assertEqual(self.client.get("/api/posts/?sort=password").status_code, 400)

    def test_list_is_paginated_with_a_fixed_number_of_queries(self):
        for index in range(10):
            create_post(self.author, f"Post {index}", category=self.category)

        self.sign_in(self.reader)

        with self.assertNumQueries(3):
            response = self.client.get("/api/posts/")

        self.assertEqual(response.data["count"], 10)
        self.assertEqual(len(response.data["results"]), 9)
        self.assertEqual(len(self.client.get("/api/posts/?page=2").data["results"]), 1)

    def test_likes_and_bookmarks(self):
        post = create_post(self.author)
        other = create_post(self.author, "Second")
        self.sign_in(self.reader)

        for _ in range(2):
            response = self.client.post(f"/api/posts/{post.slug}/like/")
            self.assertEqual(response.data, {"active": True, "count": 1})

        self.client.post(f"/api/posts/{post.slug}/bookmark/")
        self.client.post(f"/api/posts/{other.slug}/bookmark/")
        post.bookmarks.create(user=self.author)

        detail = self.client.get(f"/api/posts/{post.slug}/").data
        self.assertTrue(detail["is_liked"])
        self.assertTrue(detail["is_bookmarked"])

        saved = self.client.get("/api/bookmarks/").data["results"]
        self.assertEqual([item["slug"] for item in saved], [other.slug, post.slug])

        response = self.client.delete(f"/api/posts/{post.slug}/like/")
        self.assertEqual(response.data, {"active": False, "count": 0})

    def test_dashboard_only_shows_own_posts(self):
        post = create_post(self.author)
        create_post(self.author, "Draft", status=POST_DRAFT)
        create_post(self.reader, "Not Mine")
        post.likes.create(user=self.reader)
        self.sign_in(self.author)

        self.assertEqual(self.client.get("/api/dashboard/posts/").data["count"], 2)
        self.assertEqual(self.client.get("/api/dashboard/posts/?status=draft").data["count"], 1)
        self.assertEqual(
            self.client.get("/api/dashboard/stats/").data,
            {"published": 1, "drafts": 1, "likes": 1, "comments": 0, "saves": 0},
        )
