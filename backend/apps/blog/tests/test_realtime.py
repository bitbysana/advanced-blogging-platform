from datetime import timedelta
from unittest.mock import patch
from django.core.cache import cache
from asgiref.sync import sync_to_async
from rest_framework.test import APIClient
from django.test import TransactionTestCase
from channels.testing import WebsocketCommunicator
from rest_framework_simplejwt.tokens import AccessToken

from constants import POST_DRAFT
from config.asgi import application
from .base import create_post, create_user

ALLOWED = "http://localhost:5173"
VALIDATOR = application.application_mapping["websocket"]


class RealtimeTests(TransactionTestCase):
    def setUp(self):
        cache.clear()
        self.author = create_user("author")
        self.reader = create_user("reader")
        self.post = create_post(self.author)
        self.client = APIClient()
        self.client.force_authenticate(self.reader)

        origins = patch.object(VALIDATOR, "allowed_origins", [ALLOWED])
        origins.start()
        self.addCleanup(origins.stop)

    def socket(self, post=None, token=None, origin=ALLOWED):
        slug = (post or self.post).slug
        protocols = ["comments"] + ([f"bearer.{token}"] if token else [])
        headers = [(b"origin", origin.encode())] if origin else []

        return WebsocketCommunicator(
            application, f"/ws/posts/{slug}/comments/", headers=headers, subprotocols=protocols
        )

    async def open(self, **kwargs):
        socket = self.socket(**kwargs)
        connected, protocol = await socket.connect()

        self.assertTrue(connected)
        self.assertEqual(protocol, "comments")
        self.assertEqual(await socket.receive_json_from(), {"type": "ready"})

        return socket

    async def assertClosed(self, code, **kwargs):
        socket = self.socket(**kwargs)
        await socket.connect()
        message = await socket.receive_output()

        self.assertEqual(message["type"], "websocket.close")
        self.assertEqual(message["code"], code)

    async def request(self, method, url, data=None):
        call = getattr(self.client, method)
        return await sync_to_async(call)(url, data, format="json")

    async def test_every_viewer_receives_comment_events(self):
        first = await self.open()
        second = await self.open(token=AccessToken.for_user(self.author))

        url = f"/api/posts/{self.post.slug}/comments/"
        created = await self.request("post", url, {"body": "Hello **there**"})

        for socket in (first, second):
            event = await socket.receive_json_from()
            self.assertEqual(event["type"], "comment.created")
            self.assertEqual(event["comment"]["id"], created.data["id"])
            self.assertIn("<strong>there</strong>", event["comment"]["body_html"])
            self.assertEqual(event["comment_count"], 1)

        url = f"/api/comments/{created.data['id']}/"
        await self.request("patch", url, {"body": "Changed"})
        event = await first.receive_json_from()
        self.assertEqual(event["type"], "comment.updated")
        self.assertEqual(event["comment"]["body"], "Changed")

        await self.request("delete", url)
        event = await first.receive_json_from()
        self.assertEqual(event["type"], "comment.deleted")
        self.assertEqual(event["comment_count"], 0)

        await first.disconnect()
        await second.disconnect()

    async def test_events_stay_inside_their_post(self):
        other = await sync_to_async(create_post)(self.author, "Other")
        socket = await self.open(post=other)
        await self.request("post", f"/api/posts/{self.post.slug}/comments/", {"body": "Hi"})

        self.assertTrue(await socket.receive_nothing())
        await socket.disconnect()

    async def test_typing_needs_a_signed_in_user(self):
        watcher = await self.open()
        writer = await self.open(token=AccessToken.for_user(self.reader))

        await watcher.send_json_to({"type": "typing"})
        self.assertTrue(await writer.receive_nothing())

        await writer.send_json_to({"type": "typing"})
        await writer.send_json_to({"type": "typing"})
        event = await watcher.receive_json_from()

        self.assertEqual(event, {"type": "typing", "username": "reader", "name": "Reader"})
        self.assertTrue(await watcher.receive_nothing())
        self.assertTrue(await writer.receive_nothing())

        await watcher.disconnect()
        await writer.disconnect()

    async def test_unknown_origins_are_refused(self):
        for origin in ("https://evil.example", None):
            connected, _ = await self.socket(origin=origin).connect()
            self.assertFalse(connected)

    async def test_bad_tokens_are_refused(self):
        expired = AccessToken.for_user(self.reader)
        expired.set_exp(lifetime=-timedelta(minutes=1))

        await self.assertClosed(4401, token="not-a-token")
        await self.assertClosed(4401, token=expired)

    async def test_drafts_are_only_open_to_their_author(self):
        draft = await sync_to_async(create_post)(self.author, "Draft", status=POST_DRAFT)

        await self.assertClosed(4404, post=draft)
        await self.assertClosed(4404, post=draft, token=AccessToken.for_user(self.reader))

        socket = await self.open(post=draft, token=AccessToken.for_user(self.author))
        await socket.disconnect()

    async def test_broken_messages_close_the_socket(self):
        for text in ("not json", "x" * 500):
            socket = await self.open()
            await socket.send_to(text_data=text)
            message = await socket.receive_output()
            self.assertEqual(message["code"], 4400)

    async def test_comment_is_saved_when_the_channel_layer_is_down(self):
        with (
            patch("apps.blog.realtime.events.get_channel_layer", side_effect=OSError),
            self.assertLogs("apps.blog.realtime.events", "ERROR"),
        ):
            url = f"/api/posts/{self.post.slug}/comments/"
            response = await self.request("post", url, {"body": "Still here"})

        self.assertEqual(response.status_code, 201)
