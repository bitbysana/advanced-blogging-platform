import random
from datetime import timedelta
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify
from django.core.management.base import BaseCommand, CommandError

from apps.core.models import User
from constants import POST_PUBLISHED
from apps.blog.demo import USERS, POSTS, COMMENTS, CATEGORIES, draw_cover
from apps.blog.models import Tag, Post, Comment, Bookmark, Category, PostLike


class Command(BaseCommand):
    help = "Create demo users, categories, posts and comments."

    def add_arguments(self, parser):
        parser.add_argument("--password", default="demo-reader-2468")
        parser.add_argument(
            "--force", action="store_true", help="Allow the command outside development."
        )

    @transaction.atomic
    def handle(self, *args, password, force, **options):
        if not settings.DEBUG and not force:
            raise CommandError("Demo accounts share a known password. Use --force to continue.")

        self.random = random.Random(7)
        self.users = {row[0]: self.create_user(password, *row) for row in USERS}

        for name, slug, description in CATEGORIES:
            Category.objects.get_or_create(
                slug=slug, defaults={"name": name, "description": description}
            )

        created = [self.create_post(index, data) for index, data in enumerate(POSTS)]
        total = sum(created)

        self.stdout.write(self.style.SUCCESS(f"Created {total} demo posts."))

        if total:
            self.stdout.write(f"Sign in as nora_hale@example.com with the password: {password}")

    @staticmethod
    def create_user(password, username, first_name, last_name, bio):
        user = User.objects.filter(username=username).first()

        return user or User.objects.create_user(
            email=f"{username}@example.com",
            password=password,
            username=username,
            first_name=first_name,
            last_name=last_name,
            bio=bio,
        )

    def create_post(self, index, data):
        author = self.users[data["author"]]

        if Post.objects.filter(author=author, title=data["title"]).exists():
            return False

        post = Post(
            author=author,
            title=data["title"],
            body=data["body"].strip(),
            status=data.get("status", POST_PUBLISHED),
            category=Category.objects.filter(slug=data["category"]).first(),
        )

        if data["style"]:
            cover = draw_cover(data["category"], data["style"], index)
            post.cover.save(f"{slugify(post.title)}.webp", cover, save=False)

        post.save()
        post.tags.set(
            Tag.objects.get_or_create(slug=slugify(name), defaults={"name": name})[0]
            for name in data["tags"]
        )

        if post.is_published:
            published_at = timezone.now() - timedelta(days=index * 3, hours=index * 5 + 2)
            Post.objects.filter(pk=post.pk).update(published_at=published_at)
            self.add_reactions(post, published_at)

        return True

    def add_reactions(self, post, published_at):
        others = [user for user in self.users.values() if user != post.author]

        for user in self.random.sample(others, self.random.randint(1, 3)):
            PostLike.objects.create(post=post, user=user)

        for user in self.random.sample(others, self.random.randint(0, 2)):
            Bookmark.objects.create(post=post, user=user)

        threads = [thread for thread in COMMENTS if self.users[thread[0]] != post.author]
        moment = published_at + timedelta(minutes=25)

        for username, body, replies in self.random.sample(threads, self.random.randint(1, 3)):
            moment += timedelta(minutes=9)
            root = self.create_comment(post, username, body, moment)

            for reply_username, reply_body in replies:
                moment += timedelta(minutes=6)
                self.create_comment(post, reply_username, reply_body, moment, root)

    def create_comment(self, post, username, body, moment, parent=None):
        author = self.users[username]
        comment = Comment.objects.create(post=post, author=author, body=body, parent=parent)
        Comment.objects.filter(pk=comment.pk).update(created_at=moment)

        return comment
