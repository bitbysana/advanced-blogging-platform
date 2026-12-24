import PostCard from "./post-card";
import type { Post } from "../../types/post";

import "./PostGrid.scss";

interface PostGridProps {
  posts: Post[];
  busy?: boolean;
  featureFirst?: boolean;
}

export default function PostGrid({ posts, busy = false, featureFirst = false }: PostGridProps) {
  return (
    <div className={`post-grid ${busy ? "post-grid--busy" : ""}`} aria-busy={busy}>
      {posts.map((post, index) => (
        <PostCard key={post.id} post={post} featured={featureFirst && index === 0} />
      ))}
    </div>
  );
}
