from django.dispatch import receiver
from django.db.models.signals import post_delete

from .models import Post
from .utils import remove_file


@receiver(post_delete, sender=Post)
def delete_cover_file(sender, instance, **kwargs):
    remove_file(instance.cover)
