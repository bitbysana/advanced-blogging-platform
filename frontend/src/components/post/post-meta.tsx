import { Heart, MessageCircle } from "lucide-react";

import type { Post } from "../../types/post";
import { formatDate, plural } from "../../utils/format";

import "./PostMeta.scss";

export default function PostMeta({ post }: { post: Post }) {
  return (
    <p className="post-meta">
      <span>{post.author.name}</span>
      {post.published_at && <span>{formatDate(post.published_at)}</span>}
      <span>{post.reading_minutes} min read</span>

      <span className="post-meta__counts">
        <Heart aria-hidden="true" />
        <span aria-hidden="true">{post.like_count}</span>
        <span className="visually-hidden">{plural(post.like_count, "like")}</span>

        <MessageCircle aria-hidden="true" />
        <span aria-hidden="true">{post.comment_count}</span>
        <span className="visually-hidden">{plural(post.comment_count, "comment")}</span>
      </span>
    </p>
  );
}
