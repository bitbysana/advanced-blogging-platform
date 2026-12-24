from django.apps import apps
from django.db import models
from django.db.models.functions import Coalesce
from django.db.models import Q, Count, Value, Exists, OuterRef, Subquery

from constants import POST_PUBLISHED


def related_count(model_name, **filters):
    rows = (
        apps.get_model("blog", model_name)
        .objects.filter(post=OuterRef("pk"), **filters)
        .order_by()
        .values("post")
        .annotate(total=Count("pk"))
        .values("total")
    )

    return Coalesce(Subquery(rows), 0, output_field=models.IntegerField())


def viewer_has(model_name, user):
    if not user.is_authenticated:
        return Value(False, output_field=models.BooleanField())

    rows = apps.get_model("blog", model_name).objects.filter(post=OuterRef("pk"), user=user)

    return Exists(rows)


class PostQuerySet(models.QuerySet):
    def published(self):
        return self.filter(status=POST_PUBLISHED)

    def visible_to(self, user):
        if not user.is_authenticated:
            return self.published()

        return self.filter(Q(status=POST_PUBLISHED) | Q(author=user))

    def with_details(self, user):
        return (
            self.select_related("author", "category")
            .prefetch_related("tags")
            .annotate(
                like_count=related_count("PostLike"),
                comment_count=related_count("Comment", is_removed=False),
                is_liked=viewer_has("PostLike", user),
                is_bookmarked=viewer_has("Bookmark", user),
            )
        )
