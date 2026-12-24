import { Link } from "react-router-dom";

import PostMeta from "./post-meta";
import type { Post } from "../../types/post";

import "./PostCard.scss";

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export default function PostCard({ post, featured = false }: PostCardProps) {
  return (
    <article className={`post-card ${featured ? "post-card--featured" : ""}`}>
      {post.cover && (
        <div className="post-card__cover">
          <img src={post.cover} alt="" loading={featured ? "eager" : "lazy"} />
        </div>
      )}

      <div className="post-card__text">
        {post.category && <span className="post-card__category">{post.category.name}</span>}

        <h2>
          <Link to={`/posts/${post.slug}`}>{post.title}</Link>
        </h2>

        <p className="post-card__summary">{post.summary}</p>
        <PostMeta post={post} />
      </div>
    </article>
  );
}
