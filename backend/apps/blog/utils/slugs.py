from django.utils.text import slugify
from django.utils.crypto import get_random_string

SUFFIX_CHARS = "abcdefghjkmnpqrstuvwxyz23456789"


def unique_slug(instance, text):
    base = slugify(text)[:160].strip("-") or "post"

    if instance.slug and instance.slug.rpartition("-")[0] == base:
        return instance.slug

    others = type(instance).objects.exclude(pk=instance.pk)
    slug = base

    while others.filter(slug=slug).exists():
        slug = f"{base}-{get_random_string(5, SUFFIX_CHARS)}"

    return slug
