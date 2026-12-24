from django.urls import path

from .views import *

urlpatterns = [
    path("auth/register/", RegisterAPI.as_view(), name="register"),
    path("auth/login/", LoginAPI.as_view(), name="login"),
    path("auth/refresh/", RefreshAPI.as_view(), name="refresh"),
    path("auth/logout/", LogoutAPI.as_view(), name="logout"),
    path("auth/me/", CurrentUserAPI.as_view(), name="current-user"),
    path("auth/me/avatar/", AvatarAPI.as_view(), name="avatar"),
    path("auth/change-password/", ChangePasswordAPI.as_view(), name="change-password"),
    path("tags/", TagListAPI.as_view(), name="tags"),
    path("categories/", CategoryListAPI.as_view(), name="categories"),
    path("authors/<str:username>/", AuthorDetailAPI.as_view(), name="author"),
    path("preview/", PreviewAPI.as_view(), name="preview"),
    path("posts/", PostListAPI.as_view(), name="posts"),
    path("posts/<slug:slug>/", PostDetailAPI.as_view(), name="post"),
    path("posts/<slug:slug>/cover/", PostCoverAPI.as_view(), name="post-cover"),
    path("posts/<slug:slug>/like/", PostLikeAPI.as_view(), name="post-like"),
    path("posts/<slug:slug>/bookmark/", PostBookmarkAPI.as_view(), name="post-bookmark"),
    path("posts/<slug:slug>/comments/", CommentListAPI.as_view(), name="comments"),
    path("comments/<int:pk>/", CommentDetailAPI.as_view(), name="comment"),
    path("dashboard/posts/", OwnPostListAPI.as_view(), name="own-posts"),
    path("dashboard/stats/", PostStatsAPI.as_view(), name="own-stats"),
    path("bookmarks/", BookmarkListAPI.as_view(), name="bookmarks"),
]
