from django.db import transaction
from django.utils.text import slugify
from rest_framework import serializers

from ...models import Tag, Post, Category
from .author import AuthorSummarySerializer
from constants import (
    TAGS_PER_POST,
    POST_PUBLISHED,
    TAG_MAX_LENGTH,
    POST_BODY_MAX_LENGTH,
)


class PostCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug"]


class PostTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["name", "slug"]


class PostListSerializer(serializers.ModelSerializer):
    author = AuthorSummarySerializer(read_only=True)
    category = PostCategorySerializer(read_only=True, allow_null=True)
    tags = PostTagSerializer(many=True, read_only=True)
    like_count = serializers.IntegerField(read_only=True)
    comment_count = serializers.IntegerField(read_only=True)
    is_liked = serializers.BooleanField(read_only=True)
    is_bookmarked = serializers.BooleanField(read_only=True)

    class Meta:
        model = Post
        fields = [
            "id",
            "slug",
            "title",
            "summary",
            "cover",
            "author",
            "category",
            "tags",
            "status",
            "reading_minutes",
            "published_at",
            "updated_at",
            "like_count",
            "comment_count",
            "is_liked",
            "is_bookmarked",
        ]
        read_only_fields = fields


class PostDetailSerializer(PostListSerializer):
    class Meta(PostListSerializer.Meta):
        fields = [*PostListSerializer.Meta.fields, "excerpt", "body", "body_html"]
        read_only_fields = fields


class PostWriteSerializer(serializers.ModelSerializer):
    body = serializers.CharField(
        max_length=POST_BODY_MAX_LENGTH, required=False, allow_blank=True, trim_whitespace=False
    )
    category = serializers.SlugRelatedField(
        slug_field="slug", queryset=Category.objects.all(), required=False, allow_null=True
    )
    tags = serializers.ListField(
        child=serializers.CharField(max_length=TAG_MAX_LENGTH),
        max_length=TAGS_PER_POST,
        required=False,
    )

    class Meta:
        model = Post
        fields = ["title", "excerpt", "body", "category", "tags", "status"]

    def validate_tags(self, names):
        tags = {}

        for name in names:
            slug = slugify(name, allow_unicode=True)

            if not slug:
                raise serializers.ValidationError(f'"{name}" needs at least one letter or number.')

            tags.setdefault(slug, " ".join(name.split()))

        return tags

    def validate(self, attrs):
        status = attrs.get("status", getattr(self.instance, "status", None))
        body = attrs.get("body", getattr(self.instance, "body", ""))

        if status == POST_PUBLISHED and not body.strip():
            raise serializers.ValidationError({"body": ["Write something before you publish."]})

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        tags = validated_data.pop("tags", {})
        post = Post.objects.create(**validated_data)
        post.tags.set(self.get_tags(tags))

        return post

    @transaction.atomic
    def update(self, instance, validated_data):
        tags = validated_data.pop("tags", None)

        for name, value in validated_data.items():
            setattr(instance, name, value)

        instance.save()

        if tags is not None:
            instance.tags.set(self.get_tags(tags))

        return instance

    @staticmethod
    def get_tags(tags):
        return [
            Tag.objects.filter(name__iexact=name).first()
            or Tag.objects.get_or_create(slug=slug, defaults={"name": name})[0]
            for slug, name in tags.items()
        ]


class ImageUploadSerializer(serializers.Serializer):
    image = serializers.FileField(write_only=True)


class PreviewSerializer(serializers.Serializer):
    body = serializers.CharField(
        max_length=POST_BODY_MAX_LENGTH, allow_blank=True, trim_whitespace=False, write_only=True
    )
    body_html = serializers.CharField(read_only=True)
    reading_minutes = serializers.IntegerField(read_only=True)


class ReactionSerializer(serializers.Serializer):
    active = serializers.BooleanField(read_only=True)
    count = serializers.IntegerField(read_only=True)


class PostStatsSerializer(serializers.Serializer):
    published = serializers.IntegerField(read_only=True)
    drafts = serializers.IntegerField(read_only=True)
    likes = serializers.IntegerField(read_only=True)
    comments = serializers.IntegerField(read_only=True)
    saves = serializers.IntegerField(read_only=True)
