POST_DRAFT = "draft"
POST_PUBLISHED = "published"

POST_STATUS_CHOICES = [
    (POST_DRAFT, "Draft"),
    (POST_PUBLISHED, "Published"),
]

POST_SORT_CHOICES = [
    ("newest", "Newest First"),
    ("oldest", "Oldest First"),
    ("popular", "Most Liked"),
    ("discussed", "Most Discussed"),
]

WORDS_PER_MINUTE = 220
SUMMARY_MAX_LENGTH = 220

POST_BODY_MAX_LENGTH = 60_000
COMMENT_BODY_MAX_LENGTH = 2_000

TAG_MAX_LENGTH = 30
TAGS_PER_POST = 5

UPLOAD_MAX_BYTES = 5 * 1024 * 1024
UPLOAD_MAX_PIXELS = 40_000_000
UPLOAD_FORMATS = ("JPEG", "PNG", "WEBP")

COVER_SIZE = (1600, 1600)
AVATAR_SIZE = (400, 400)
