import json
import time
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer

from ..models import Post
from .events import comment_group

SUBPROTOCOL = "comments"
TYPING_INTERVAL = 2
MESSAGE_MAX_LENGTH = 200

CLOSE_BAD_MESSAGE = 4400
CLOSE_TOKEN_REJECTED = 4401
CLOSE_NOT_FOUND = 4404


class CommentConsumer(AsyncWebsocketConsumer):
    group = None
    last_typing = float("-inf")

    async def connect(self):
        offered = self.scope.get("subprotocols", [])
        await self.accept(SUBPROTOCOL if SUBPROTOCOL in offered else None)

        if self.scope["token_rejected"]:
            await self.close(CLOSE_TOKEN_REJECTED)
            return

        self.user = self.scope["user"]
        post_id = await self.get_post_id()

        if post_id is None:
            await self.close(CLOSE_NOT_FOUND)
            return

        self.group = comment_group(post_id)
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.send_payload({"type": "ready"})

    async def disconnect(self, code):
        if self.group:
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        if self.group is None:
            return

        if not text_data or len(text_data) > MESSAGE_MAX_LENGTH:
            await self.close(CLOSE_BAD_MESSAGE)
            return

        try:
            message = json.loads(text_data)
        except ValueError:
            await self.close(CLOSE_BAD_MESSAGE)
            return

        if isinstance(message, dict) and message.get("type") == "typing":
            await self.announce_typing()

    async def announce_typing(self):
        now = time.monotonic()

        if not self.user.is_authenticated or now - self.last_typing < TYPING_INTERVAL:
            return

        self.last_typing = now

        await self.channel_layer.group_send(
            self.group,
            {
                "type": "comment.event",
                "sender": self.channel_name,
                "payload": {
                    "type": "typing",
                    "username": self.user.username,
                    "name": self.user.get_full_name(),
                },
            },
        )

    async def comment_event(self, event):
        if event.get("sender") != self.channel_name:
            await self.send_payload(event["payload"])

    async def send_payload(self, payload):
        await self.send(text_data=json.dumps(payload))

    @database_sync_to_async
    def get_post_id(self):
        posts = Post.objects.visible_to(self.user)
        slug = self.scope["url_route"]["kwargs"]["slug"]

        return posts.filter(slug=slug).values_list("pk", flat=True).first()
