from channels.db import database_sync_to_async
from rest_framework.exceptions import APIException
from django.contrib.auth.models import AnonymousUser

from .jwt_auth import CustomJWTAuthentication

TOKEN_PREFIX = "bearer."


class JWTWebSocketMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        token = self.get_token(scope)
        scope = {**scope, "user": AnonymousUser(), "token_rejected": False}

        if token:
            try:
                scope["user"] = await self.get_user(token)
            except APIException:
                scope["token_rejected"] = True

        return await self.app(scope, receive, send)

    @staticmethod
    def get_token(scope):
        for protocol in scope.get("subprotocols", []):
            if protocol.startswith(TOKEN_PREFIX):
                return protocol.removeprefix(TOKEN_PREFIX)

        return None

    @database_sync_to_async
    def get_user(self, token):
        return CustomJWTAuthentication().authenticate_token(token.encode())
