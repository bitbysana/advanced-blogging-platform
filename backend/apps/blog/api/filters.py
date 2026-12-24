import django_filters
from django.db.models import Q

from ..models import Post
from constants import POST_SORT_CHOICES, POST_STATUS_CHOICES

SORT_FIELDS = {
    "newest": ("-published_at", "-id"),
    "oldest": ("published_at", "id"),
    "popular": ("-like_count", "-published_at", "-id"),
    "discussed": ("-comment_count", "-published_at", "-id"),
}


class PostFilter(django_filters.FilterSet):
    search = django_filters.CharFilter(method="filter_search", max_length=100)
    category = django_filters.CharFilter(field_name="category__slug")
    tag = django_filters.CharFilter(field_name="tags__slug")
    author = django_filters.CharFilter(field_name="author__username")
    sort = django_filters.ChoiceFilter(choices=POST_SORT_CHOICES, method="filter_sort")

    class Meta:
        model = Post
        fields = ["search", "category", "tag", "author", "sort"]

    def filter_search(self, queryset, name, value):
        for word in value.split():
            tagged = Post.objects.filter(tags__name__icontains=word).values("pk")
            queryset = queryset.filter(
                Q(title__icontains=word)
                | Q(excerpt__icontains=word)
                | Q(body__icontains=word)
                | Q(category__name__icontains=word)
                | Q(author__first_name__icontains=word)
                | Q(author__last_name__icontains=word)
                | Q(pk__in=tagged)
            )

        return queryset

    def filter_sort(self, queryset, name, value):
        return queryset.order_by(*SORT_FIELDS[value])


class OwnPostFilter(django_filters.FilterSet):
    status = django_filters.ChoiceFilter(choices=POST_STATUS_CHOICES)

    class Meta:
        model = Post
        fields = ["status"]
