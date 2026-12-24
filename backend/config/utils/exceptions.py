import logging
from rest_framework.views import exception_handler, set_rollback
from django.core.exceptions import ValidationError as DjangoValidationError

from .response import JSendResponse

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    if isinstance(exc, DjangoValidationError):
        set_rollback()
        data = exc.message_dict if hasattr(exc, "error_dict") else {"detail": exc.messages}
        return JSendResponse.fail(data=data, status_code=400)

    response = exception_handler(exc, context)

    if response is None:
        set_rollback()
        logger.exception("Unhandled exception", exc_info=exc)
        return JSendResponse.error(message="Internal Server Error", status_code=500)

    headers = {
        name: response.headers[name]
        for name in ("Retry-After", "WWW-Authenticate")
        if name in response.headers
    }

    return JSendResponse.fail(
        data=response.data,
        status_code=response.status_code,
        headers=headers,
    )
