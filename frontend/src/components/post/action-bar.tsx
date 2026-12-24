import { Bookmark, Heart, MessageCircle, Share2 } from "lucide-react";

import { useToast } from "../../hooks/use-toast";
import type { PostDetail } from "../../types/post";
import { useReaction } from "../../hooks/use-reaction";

import "./ActionBar.scss";

interface ActionBarProps {
  post: PostDetail;
  onComment: () => void;
}

export default function ActionBar({ post, onComment }: ActionBarProps) {
  const showToast = useToast();
  const like = useReaction(post, "like");
  const bookmark = useReaction(post, "bookmark");

  const share = async () => {
    const details = { title: post.title, url: window.location.href };

    try {
      if (navigator.share) {
        await navigator.share(details);
        return;
      }

      await navigator.clipboard.writeText(details.url);
      showToast("Link copied");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        showToast("The link could not be shared.");
      }
    }
  };

  return (
    <div className="action-bar" role="toolbar" aria-label="Post actions">
      <button type="button" aria-pressed={like.active} onClick={like.toggle}>
        <Heart aria-hidden="true" />
        <span>
          {like.active ? "Liked" : "Like"} <b>{post.like_count}</b>
        </span>
      </button>

      <button type="button" onClick={onComment}>
        <MessageCircle aria-hidden="true" />
        <span>
          Comments <b>{post.comment_count}</b>
        </span>
      </button>

      <button type="button" aria-pressed={bookmark.active} onClick={bookmark.toggle}>
        <Bookmark aria-hidden="true" />
        <span>{bookmark.active ? "Saved" : "Save"}</span>
      </button>

      <button type="button" onClick={share}>
        <Share2 aria-hidden="true" />
        <span>Share</span>
      </button>
    </div>
  );
}
