from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions
from rest_framework.throttling import ScopedRateThrottle

from ...realtime import broadcast
from ...models import Post, Comment
from ..pagination import CommentPagination
from ..permissions import CanChangeComment
from ..serializers import CommentSerializer


def comment_total(post_id):
    return Comment.objects.filter(post=post_id, is_removed=False).count()


class CommentListAPI(generics.ListCreateAPIView):
    throttle_scope = "comment"
    queryset = Comment.objects.none()
    pagination_class = CommentPagination
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_throttles(self):
        throttles = super().get_throttles()

        if self.request.method == "POST":
            return throttles

        return [item for item in throttles if not isinstance(item, ScopedRateThrottle)]

    def get_post(self):
        if not hasattr(self, "post_object"):
            posts = Post.objects.published()
            self.post_object = get_object_or_404(posts, slug=self.kwargs["slug"])

        return self.post_object

    def get_queryset(self):
        replies = Comment.objects.select_related("author")
        comments = Comment.objects.filter(post=self.get_post(), parent=None)

        return comments.select_related("author").prefetch_related(Prefetch("replies", replies))

    def get_serializer_context(self):
        context = super().get_serializer_context()

        if self.kwargs:
            context["post"] = self.get_post()

        return context

    def perform_create(self, serializer):
        post = self.get_post()
        serializer.save(post=post, author=self.request.user)

        broadcast(
            post.pk,
            "comment.created",
            comment=serializer.data,
            comment_count=comment_total(post.pk),
        )


@extend_schema(methods=["PATCH"], request=CommentSerializer, responses=CommentSerializer)
class CommentDetailAPI(generics.UpdateAPIView, generics.DestroyAPIView):
    http_method_names = ["patch", "delete", "options"]
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated, CanChangeComment]
    queryset = Comment.objects.filter(is_removed=False).select_related("post", "author", "parent")

    def perform_update(self, serializer):
        comment = serializer.save(is_edited=True)
        self.announce_update(comment, serializer.data)

    def perform_destroy(self, comment):
        parent = comment.parent

        if comment.replies.exists():
            comment.body = ""
            comment.is_removed = True
            comment.save()
            self.announce_update(comment, self.get_serializer(comment).data)
            return

        removed_id, parent_id, post_id = comment.pk, comment.parent_id, comment.post_id
        comment.delete()

        if parent and parent.is_removed and not parent.replies.exists():
            removed_id, parent_id = parent.pk, None
            parent.delete()

        broadcast(
            post_id,
            "comment.deleted",
            id=removed_id,
            parent=parent_id,
            comment_count=comment_total(post_id),
        )

    @staticmethod
    def announce_update(comment, data):
        broadcast(
            comment.post_id,
            "comment.updated",
            comment=data,
            comment_count=comment_total(comment.post_id),
        )
