from rest_framework import serializers

from ...models import Comment
from .author import AuthorSummarySerializer
from constants import COMMENT_BODY_MAX_LENGTH


class ReplySerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    body = serializers.CharField(max_length=COMMENT_BODY_MAX_LENGTH)

    class Meta:
        model = Comment
        fields = [
            "id",
            "parent",
            "author",
            "body",
            "body_html",
            "is_edited",
            "is_removed",
            "created_at",
        ]
        read_only_fields = ["body_html", "is_edited", "is_removed"]

    def get_author(self, comment) -> AuthorSummarySerializer(allow_null=True):
        if comment.is_removed:
            return None

        return AuthorSummarySerializer(comment.author, context=self.context).data

    def validate_parent(self, parent):
        if self.instance:
            return self.instance.parent

        if parent is None:
            return None

        if parent.post_id != self.context["post"].pk or parent.is_removed:
            raise serializers.ValidationError("You can only reply to a comment on this post.")

        return parent.parent or parent


class CommentSerializer(ReplySerializer):
    replies = ReplySerializer(many=True, read_only=True)

    class Meta(ReplySerializer.Meta):
        fields = [*ReplySerializer.Meta.fields, "replies"]
