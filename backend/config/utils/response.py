from rest_framework import status
from rest_framework.response import Response


class JSendResponse:

    @staticmethod
    def fail(data=None, status_code=status.HTTP_400_BAD_REQUEST, **kwargs):
        return Response({"status": "fail", "data": data}, status=status_code, **kwargs)

    @staticmethod
    def error(message, status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, **kwargs):
        return Response({"status": "error", "message": message}, status=status_code, **kwargs)
