from io import BytesIO
from uuid import uuid4
from django.db import transaction
from django.core.files.base import ContentFile
from rest_framework.exceptions import ValidationError
from PIL import Image, ImageOps, UnidentifiedImageError

from constants import UPLOAD_FORMATS, UPLOAD_MAX_BYTES, UPLOAD_MAX_PIXELS


def process_image(upload, max_size):
    if upload is None:
        raise ValidationError({"image": ["Choose an image to upload."]})

    if upload.size > UPLOAD_MAX_BYTES:
        raise ValidationError({"image": ["The image must be 5 MB or smaller."]})

    try:
        image = Image.open(upload, formats=UPLOAD_FORMATS)

        if image.width * image.height > UPLOAD_MAX_PIXELS:
            raise ValidationError({"image": ["The image has too many pixels."]})

        image = ImageOps.exif_transpose(image).convert("RGB")
    except (OSError, ValueError, SyntaxError, UnidentifiedImageError, Image.DecompressionBombError):
        raise ValidationError({"image": ["Upload a valid JPEG, PNG or WebP image."]})

    image.thumbnail(max_size)

    buffer = BytesIO()
    image.save(buffer, "WEBP", quality=84)

    return ContentFile(buffer.getvalue(), name=f"{uuid4().hex}.webp")


def remove_file(file):
    if file:
        storage, name = file.storage, file.name
        transaction.on_commit(lambda: storage.delete(name))
