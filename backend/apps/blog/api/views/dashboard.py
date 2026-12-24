from rest_framework import generics
from django.db.models import Q, Count
from rest_framework.views import APIView
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from django_filters.rest_framework import DjangoFilterBackend

from ..filters import OwnPostFilter
from constants import POST_DRAFT, POST_PUBLISHED
from ...models import Post, Comment, Bookmark, PostLike
from ..serializers import PostListSerializer, PostStatsSerializer


class OwnPostListAPI(generics.ListAPIView):
    queryset = Post.objects.none()
    filterset_class = OwnPostFilter
    filter_backends = [DjangoFilterBackend]
    serializer_class = PostListSerializer

    def get_queryset(self):
        user = self.request.user
        return Post.objects.filter(author=user).with_details(user).order_by("-updated_at", "-id")


class PostStatsAPI(APIView):
    @extend_schema(responses=PostStatsSerializer)
    def get(self, request):
        user = request.user
        posts = Post.objects.filter(author=user).aggregate(
            published=Count("pk", filter=Q(status=POST_PUBLISHED)),
            drafts=Count("pk", filter=Q(status=POST_DRAFT)),
        )

        return Response(
            {
                **posts,
                "likes": PostLike.objects.filter(post__author=user).count(),
                "comments": Comment.objects.filter(post__author=user, is_removed=False).count(),
                "saves": Bookmark.objects.filter(post__author=user).count(),
            }
        )


class BookmarkListAPI(generics.ListAPIView):
    queryset = Post.objects.none()
    serializer_class = PostListSerializer

    def get_queryset(self):
        user = self.request.user
        saved = Post.objects.published().filter(bookmarks__user=user)

        return saved.with_details(user).order_by("-bookmarks__created_at", "-id")
