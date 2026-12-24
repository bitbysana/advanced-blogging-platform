from django.db.models import Q, Count
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework.parsers import MultiPartParser
from rest_framework import generics, permissions, status
from django_filters.rest_framework import DjangoFilterBackend

from ..filters import PostFilter
from apps.core.models import User
from ..permissions import IsAuthorOrReadOnly
from ...models import Post, Bookmark, PostLike
from constants import COVER_SIZE, POST_PUBLISHED
from ...utils import remove_file, process_image, reading_minutes, render_post_markdown
from ..serializers import (
    AuthorSerializer,
    PreviewSerializer,
    PostListSerializer,
    ReactionSerializer,
    PostWriteSerializer,
    PostDetailSerializer,
    ImageUploadSerializer,
)


class PostListAPI(generics.ListAPIView):
    filterset_class = PostFilter
    filter_backends = [DjangoFilterBackend]
    serializer_class = PostListSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Post.objects.published().with_details(self.request.user)

    @extend_schema(request=PostWriteSerializer, responses={201: PostDetailSerializer})
    def post(self, request):
        serializer = PostWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = serializer.save(author=request.user)

        return Response(post_details(request, post), status=status.HTTP_201_CREATED)


def post_details(request, post):
    fresh = Post.objects.with_details(request.user).get(pk=post.pk)
    return PostDetailSerializer(fresh, context={"request": request}).data


class PostDetailAPI(generics.RetrieveDestroyAPIView):
    lookup_field = "slug"
    queryset = Post.objects.none()
    serializer_class = PostDetailSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def get_queryset(self):
        user = self.request.user
        return Post.objects.visible_to(user).with_details(user)

    @extend_schema(request=PostWriteSerializer, responses=PostDetailSerializer)
    def patch(self, request, slug):
        serializer = PostWriteSerializer(self.get_object(), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        return Response(post_details(request, serializer.save()))


class PostCoverAPI(APIView):
    throttle_scope = "upload"
    parser_classes = [MultiPartParser]
    permission_classes = [permissions.IsAuthenticated, IsAuthorOrReadOnly]

    @extend_schema(request=ImageUploadSerializer, responses=PostDetailSerializer)
    def post(self, request, slug):
        post = self.get_post(slug)
        image = process_image(request.FILES.get("image"), COVER_SIZE)

        return self.replace_cover(request, post, image)

    @extend_schema(request=None, responses=PostDetailSerializer)
    def delete(self, request, slug):
        return self.replace_cover(request, self.get_post(slug), None)

    def get_post(self, slug):
        post = get_object_or_404(Post.objects.visible_to(self.request.user), slug=slug)
        self.check_object_permissions(self.request, post)

        return post

    @staticmethod
    def replace_cover(request, post, image):
        remove_file(post.cover)
        post.cover = image
        post.save(update_fields=["cover", "updated_at"])

        return Response(post_details(request, post))


class PostReactionAPI(APIView):
    reaction_model = None

    @extend_schema(request=None, responses=ReactionSerializer)
    def post(self, request, slug):
        post = self.get_post(slug)
        self.reaction_model.objects.get_or_create(post=post, user=request.user)

        return self.respond(post, True)

    @extend_schema(request=None, responses=ReactionSerializer)
    def delete(self, request, slug):
        post = self.get_post(slug)
        self.reaction_model.objects.filter(post=post, user=request.user).delete()

        return self.respond(post, False)

    @staticmethod
    def get_post(slug):
        return get_object_or_404(Post.objects.published(), slug=slug)

    def respond(self, post, active):
        count = self.reaction_model.objects.filter(post=post).count()
        return Response({"active": active, "count": count})


class PostLikeAPI(PostReactionAPI):
    reaction_model = PostLike


class PostBookmarkAPI(PostReactionAPI):
    reaction_model = Bookmark


class PreviewAPI(APIView):
    @extend_schema(request=PreviewSerializer, responses=PreviewSerializer)
    def post(self, request):
        serializer = PreviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        body_html = render_post_markdown(serializer.validated_data["body"])

        return Response({"body_html": body_html, "reading_minutes": reading_minutes(body_html)})


class AuthorDetailAPI(generics.RetrieveAPIView):
    lookup_field = "username"
    serializer_class = AuthorSerializer
    permission_classes = [permissions.AllowAny]
    queryset = User.objects.filter(is_active=True).annotate(
        post_count=Count("posts", filter=Q(posts__status=POST_PUBLISHED))
    )
