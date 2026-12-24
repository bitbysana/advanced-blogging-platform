from django.contrib import admin

from .models import Tag, Post, Comment, Bookmark, Category, PostLike


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "description")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "category", "status", "published_at")
    list_filter = ("status", "category", "published_at")
    search_fields = ("title", "body", "author__email", "author__username")
    autocomplete_fields = ("author", "category", "tags")
    readonly_fields = ("slug", "summary", "reading_minutes", "published_at", "created_at")
    list_select_related = ("author", "category")


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ("post", "author", "body", "is_removed", "created_at")
    list_filter = ("is_removed", "created_at")
    search_fields = ("body", "author__email", "post__title")
    raw_id_fields = ("post", "author", "parent")
    list_select_related = ("post", "author")


@admin.register(PostLike, Bookmark)
class ReactionAdmin(admin.ModelAdmin):
    list_display = ("post", "user", "created_at")
    raw_id_fields = ("post", "user")
    list_select_related = ("post", "user")
