import os
from decouple import config
from django.core.asgi import get_asgi_application

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    config(
        "DJANGO_SETTINGS_MODULE",
        default="config.settings.production",
    ),
)

django_application = get_asgi_application()

from django.conf import settings
from channels.routing import URLRouter, ProtocolTypeRouter
from channels.security.websocket import OriginValidator

from config.auth.ws_auth import JWTWebSocketMiddleware
from apps.blog.realtime.routing import websocket_urlpatterns

application = ProtocolTypeRouter(
    {
        "http": django_application,
        "websocket": OriginValidator(
            JWTWebSocketMiddleware(URLRouter(websocket_urlpatterns)),
            settings.WEBSOCKET_ALLOWED_ORIGINS,
        ),
    }
)
