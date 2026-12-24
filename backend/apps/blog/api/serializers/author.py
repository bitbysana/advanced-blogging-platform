from rest_framework import serializers

from apps.core.models import User


class AuthorSummarySerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = ["username", "name", "avatar"]
        read_only_fields = fields


class AuthorSerializer(AuthorSummarySerializer):
    post_count = serializers.IntegerField(read_only=True)

    class Meta(AuthorSummarySerializer.Meta):
        fields = ["username", "name", "avatar", "bio", "date_joined", "post_count"]
        read_only_fields = fields
