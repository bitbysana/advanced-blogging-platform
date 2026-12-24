from django.db import models
from django.conf import settings
from django.utils import timezone

from ..managers import PostQuerySet
from ..utils import summarise, unique_slug, reading_minutes, render_post_markdown
from constants import (
    POST_DRAFT,
    POST_PUBLISHED,
    SUMMARY_MAX_LENGTH,
    POST_STATUS_CHOICES,
)


class Post(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="posts"
    )
    category = models.ForeignKey(
        "blog.Category", on_delete=models.SET_NULL, null=True, blank=True, related_name="posts"
    )
    tags = models.ManyToManyField("blog.Tag", blank=True, related_name="posts")

    title = models.CharField(max_length=140)
    slug = models.SlugField(max_length=170, unique=True, editable=False)
    cover = models.ImageField(upload_to="covers/", null=True, blank=True)
    excerpt = models.CharField(max_length=SUMMARY_MAX_LENGTH, blank=True)
    body = models.TextField(blank=True)

    summary = models.CharField(max_length=SUMMARY_MAX_LENGTH, blank=True, editable=False)
    body_html = models.TextField(blank=True, editable=False)
    reading_minutes = models.PositiveSmallIntegerField(default=1, editable=False)

    status = models.CharField(max_length=10, choices=POST_STATUS_CHOICES, default=POST_DRAFT)
    published_at = models.DateTimeField(null=True, blank=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = PostQuerySet.as_manager()

    class Meta:
        ordering = ["-published_at", "-id"]
        indexes = [
            models.Index(fields=["status", "-published_at"]),
            models.Index(fields=["author", "status"]),
        ]

    def __str__(self):
        return self.title

    @property
    def is_published(self):
        return self.status == POST_PUBLISHED

    def save(self, *args, **kwargs):
        if kwargs.get("update_fields") is None:
            self.prepare_content()

        super().save(*args, **kwargs)

    def prepare_content(self):
        if self.published_at is None:
            self.slug = unique_slug(self, self.title)

        if self.is_published and self.published_at is None:
            self.published_at = timezone.now()

        self.body_html = render_post_markdown(self.body)
        self.reading_minutes = reading_minutes(self.body_html)
        self.summary = self.excerpt or summarise(self.body_html)


class PostLike(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="likes")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="post_likes"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["post", "user"], name="unique_post_like"),
        ]

    def __str__(self):
        return f"{self.user} likes {self.post}"


class Bookmark(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="bookmarks")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookmarks"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(fields=["post", "user"], name="unique_bookmark"),
        ]

    def __str__(self):
        return f"{self.user} saved {self.post}"
