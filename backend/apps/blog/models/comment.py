from django.db import models
from django.conf import settings

from ..utils import render_comment_markdown
from constants import COMMENT_BODY_MAX_LENGTH


class Comment(models.Model):
    post = models.ForeignKey("blog.Post", on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="comments"
    )
    parent = models.ForeignKey(
        "self", on_delete=models.CASCADE, null=True, blank=True, related_name="replies"
    )
    body = models.TextField(max_length=COMMENT_BODY_MAX_LENGTH, blank=True)
    body_html = models.TextField(blank=True, editable=False)
    is_edited = models.BooleanField(default=False)
    is_removed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        indexes = [
            models.Index(fields=["post", "parent", "-created_at"]),
        ]

    def __str__(self):
        return f"{self.author} on {self.post}"

    def save(self, *args, **kwargs):
        self.body_html = render_comment_markdown(self.body)
        super().save(*args, **kwargs)
