import logging
from django.db import transaction
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

logger = logging.getLogger(__name__)


def comment_group(post_id):
    return f"post-{post_id}-comments"


def broadcast(post_id, event, **payload):
    message = {"type": "comment.event", "payload": {"type": event, **payload}}

    def send():
        try:
            async_to_sync(get_channel_layer().group_send)(comment_group(post_id), message)
        except Exception:
            logger.exception("Could not broadcast %s for post %s", event, post_id)

    transaction.on_commit(send)
