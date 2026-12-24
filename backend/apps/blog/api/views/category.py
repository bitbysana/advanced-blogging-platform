from rest_framework import generics
from django.db.models import Q, Count
from rest_framework.permissions import AllowAny

from ...models import Tag, Category
from constants import POST_PUBLISHED
from ..serializers import TagSerializer, CategorySerializer

PUBLISHED_POSTS = Count("posts", filter=Q(posts__status=POST_PUBLISHED))


class CategoryListAPI(generics.ListAPIView):
    pagination_class = None
    permission_classes = [AllowAny]
    serializer_class = CategorySerializer
    queryset = Category.objects.annotate(post_count=PUBLISHED_POSTS).order_by("name")


class TagListAPI(generics.ListAPIView):
    pagination_class = None
    permission_classes = [AllowAny]
    serializer_class = TagSerializer

    def get_queryset(self):
        tags = Tag.objects.annotate(post_count=PUBLISHED_POSTS).filter(post_count__gt=0)
        return tags.order_by("-post_count", "name")[:20]
