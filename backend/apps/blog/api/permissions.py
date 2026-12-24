from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsAuthorOrReadOnly(BasePermission):
    message = "Only the author can change this."

    def has_object_permission(self, request, view, obj):
        return request.method in SAFE_METHODS or obj.author_id == request.user.id


class CanChangeComment(BasePermission):
    message = "You cannot change this comment."

    def has_object_permission(self, request, view, obj):
        if obj.author_id == request.user.id:
            return True

        moderates = obj.post.author_id == request.user.id or request.user.is_staff

        return request.method == "DELETE" and moderates
