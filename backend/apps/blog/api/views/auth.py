from rest_framework.views import APIView
from django.contrib.auth import authenticate
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.parsers import MultiPartParser
from django.contrib.auth.models import update_last_login
from rest_framework import generics, permissions, status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
    OutstandingToken,
)

from constants import AVATAR_SIZE
from ...utils import remove_file, process_image
from config.utils.response import JSendResponse
from ..serializers import (
    LoginSerializer,
    LogoutSerializer,
    SessionSerializer,
    RegisterSerializer,
    CurrentUserSerializer,
    ImageUploadSerializer,
    ChangePasswordSerializer,
)


def session_response(request, user, status_code=status.HTTP_200_OK):
    refresh = RefreshToken.for_user(user)
    update_last_login(None, user)

    return Response(
        {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": CurrentUserSerializer(user, context={"request": request}).data,
        },
        status=status_code,
    )


class RegisterAPI(APIView):
    throttle_scope = "auth"
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    @extend_schema(request=RegisterSerializer, responses={201: SessionSerializer})
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        return session_response(request, serializer.save(), status.HTTP_201_CREATED)


class LoginAPI(APIView):
    throttle_scope = "auth"
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    @extend_schema(request=LoginSerializer, responses=SessionSerializer)
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(request, **serializer.validated_data)

        if user is None:
            return JSendResponse.fail(
                data={"detail": "Incorrect email or password."},
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        return session_response(request, user)


class RefreshAPI(TokenRefreshView):
    throttle_scope = "refresh"


class LogoutAPI(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    @extend_schema(request=LogoutSerializer, responses={204: None})
    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            RefreshToken(serializer.validated_data["refresh"]).blacklist()
        except TokenError:
            pass

        return Response(status=status.HTTP_204_NO_CONTENT)


class CurrentUserAPI(generics.RetrieveUpdateAPIView):
    http_method_names = ["get", "patch", "head", "options"]
    serializer_class = CurrentUserSerializer

    def get_object(self):
        return self.request.user


class AvatarAPI(APIView):
    throttle_scope = "upload"
    parser_classes = [MultiPartParser]

    @extend_schema(request=ImageUploadSerializer, responses=CurrentUserSerializer)
    def post(self, request):
        image = process_image(request.FILES.get("image"), AVATAR_SIZE)
        return self.replace_avatar(request, image)

    @extend_schema(request=None, responses=CurrentUserSerializer)
    def delete(self, request):
        return self.replace_avatar(request, None)

    def replace_avatar(self, request, image):
        user = request.user
        previous = user.avatar

        if previous:
            remove_file(previous)

        user.avatar = image
        user.save(update_fields=["avatar"])

        return Response(CurrentUserSerializer(user, context={"request": request}).data)


class ChangePasswordAPI(APIView):
    throttle_scope = "auth"

    @extend_schema(request=ChangePasswordSerializer, responses=SessionSerializer)
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)

        user = request.user
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])

        BlacklistedToken.objects.bulk_create(
            [BlacklistedToken(token=token) for token in OutstandingToken.objects.filter(user=user)],
            ignore_conflicts=True,
        )

        return session_response(request, user)
