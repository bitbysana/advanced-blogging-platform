import re
import nh3
import html
import math
import markdown
from django.utils.text import Truncator

from constants import WORDS_PER_MINUTE, SUMMARY_MAX_LENGTH

POST_TAGS = {
    "a",
    "p",
    "br",
    "hr",
    "h2",
    "h3",
    "h4",
    "em",
    "ul",
    "ol",
    "li",
    "del",
    "img",
    "pre",
    "code",
    "strong",
    "blockquote",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
}

COMMENT_TAGS = {"a", "p", "br", "em", "ul", "ol", "li", "code", "strong", "blockquote"}

ATTRIBUTES = {
    "a": {"href", "title"},
    "img": {"src", "alt", "title"},
}

URL_SCHEMES = {"http", "https", "mailto"}


def sanitise(value, tags):
    return nh3.clean(
        value,
        tags=tags,
        attributes={tag: names for tag, names in ATTRIBUTES.items() if tag in tags},
        url_schemes=URL_SCHEMES,
        link_rel="nofollow noopener noreferrer",
    )


def render_post_markdown(text):
    rendered = markdown.markdown(text, extensions=["fenced_code", "tables", "sane_lists"])
    rendered = rendered.replace("<h1>", "<h2>").replace("</h1>", "</h2>")

    return sanitise(rendered, POST_TAGS)


def render_comment_markdown(text):
    rendered = markdown.markdown(text, extensions=["nl2br", "sane_lists"])

    return sanitise(rendered, COMMENT_TAGS)


def plain_text(value):
    spaced = value.replace("</", " </")

    return " ".join(html.unescape(nh3.clean(spaced, tags=set())).split())


def reading_minutes(value):
    return max(1, math.ceil(len(plain_text(value).split()) / WORDS_PER_MINUTE))


def summarise(value):
    paragraphs = re.findall(r"<p>.*?</p>", value, re.DOTALL)
    text = plain_text(" ".join(paragraphs) or value)

    return Truncator(text).chars(SUMMARY_MAX_LENGTH, truncate="...")
