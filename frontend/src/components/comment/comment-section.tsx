import type { Ref } from "react";
import { MessageCircle } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import Button from "../common/button";
import Spinner from "../common/spinner";
import CommentForm from "./comment-form";
import CommentItem from "./comment-item";
import { plural } from "../../utils/format";
import { useAuth } from "../../hooks/use-auth";
import { useToast } from "../../hooks/use-toast";
import type { PostDetail } from "../../types/post";
import { getErrorMessage } from "../../utils/errors";
import { useComments } from "../../hooks/use-comments";
import { commentRepository } from "../../repositories/comment";
import { useCommentStream } from "../../hooks/use-comment-stream";
import StateMessage, { ErrorMessage } from "../common/state-message";
import type { CommentChange, StreamStatus } from "../../types/comment";

import "./CommentSection.scss";

interface CommentSectionProps {
  post: PostDetail;
  ref: Ref<HTMLElement>;
}

const STATUS_TEXT: Record<StreamStatus, string> = {
  live: "Live",
  connecting: "Connecting",
  polling: "Reconnecting, checking every few seconds",
};

const describeTyping = (names: string[]) => {
  if (names.length === 1) return `${names[0]} is typing`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing`;

  return `${names.length} people are typing`;
};

export default function CommentSection({ post, ref }: CommentSectionProps) {
  const { user } = useAuth();
  const location = useLocation();
  const showToast = useToast();
  const username = user?.username;

  const { comments, query, applyChange, reload } = useComments(post.slug);
  const [fresh, setFresh] = useState<number[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [replyingTo, setReplyingTo] = useState<number | null>(null);

  const receiveChange = useCallback(
    (change: CommentChange) => {
      applyChange(change);

      if (change.type !== "comment.created" || !change.comment.author) return;
      if (change.comment.author.username === username) return;

      setFresh((current) => [...current, change.comment.id]);
      setAnnouncement(`New comment from ${change.comment.author.name}`);
    },
    [applyChange, username],
  );

  const { status, typing, sendTyping } = useCommentStream({
    slug: post.slug,
    username,
    onReload: reload,
    onChange: receiveChange,
  });

  const add = async (body: string, parent: number | null) => {
    await commentRepository.create(post.slug, body, parent);
    setReplyingTo(null);
    reload();
  };

  const edit = async (id: number, body: string) => {
    await commentRepository.update(id, body);
    reload();
  };

  const remove = async (id: number) => {
    try {
      await commentRepository.remove(id);
      reload();
    } catch (error) {
      showToast(getErrorMessage(error));
    }
  };

  const renderList = () => {
    if (query.isPending) return <Spinner label="Loading comments" />;
    if (query.isError) return <ErrorMessage error={query.error} onRetry={query.refetch} />;

    if (!comments.length) {
      return (
        <StateMessage
          icon={MessageCircle}
          title="No Comments Yet"
          text="The first thought is always the hardest one. Yours can be short."
        />
      );
    }

    return comments.map((comment) => {
      const abilities = {
        username,
        onEdit: edit,
        onDelete: remove,
        canModerate: Boolean(user && (user.is_staff || post.author.username === username)),
        onReply: () => setReplyingTo(comment.id),
      };

      return (
        <div key={comment.id} className="comment-thread">
          <CommentItem comment={comment} isFresh={fresh.includes(comment.id)} {...abilities} />

          <div className="comment-thread__replies">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                isFresh={fresh.includes(reply.id)}
                {...abilities}
              />
            ))}

            {replyingTo === comment.id && user && (
              <CommentForm
                autoFocus
                submitLabel="Reply"
                label="Write a reply"
                onTyping={sendTyping}
                onCancel={() => setReplyingTo(null)}
                onSubmit={(body) => add(body, comment.id)}
              />
            )}

            {replyingTo === comment.id && !user && (
              <p className="comment-thread__sign-in">
                <Link to="/login" state={{ from: location.pathname }}>
                  Log in
                </Link>{" "}
                to reply.
              </p>
            )}
          </div>
        </div>
      );
    });
  };

  return (
    <section ref={ref} className="comments block" aria-labelledby="comments-title">
      <header className="comments__header">
        <h2 id="comments-title">{plural(post.comment_count, "Comment")}</h2>
        <span className={`live-status live-status--${status}`}>{STATUS_TEXT[status]}</span>
      </header>

      {user ? (
        <CommentForm
          submitLabel="Comment"
          label="Add a comment"
          onTyping={sendTyping}
          onSubmit={(body) => add(body, null)}
        />
      ) : (
        <Link
          to="/login"
          state={{ from: location.pathname }}
          className="button button--neutral comments__sign-in"
        >
          Log In to Comment
        </Link>
      )}

      <p className="comments__typing" aria-live="polite">
        {typing.length > 0 && describeTyping(typing)}
      </p>

      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>

      {renderList()}

      {query.hasNextPage && (
        <Button
          tone="neutral"
          className="comments__more"
          busy={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        >
          Show Older Comments
        </Button>
      )}
    </section>
  );
}
