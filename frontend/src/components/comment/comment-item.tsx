import { useState } from "react";
import { Link } from "react-router-dom";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";

import Sheet from "../common/sheet";
import Avatar from "../common/avatar";
import CommentForm from "./comment-form";
import { formatTime } from "../../utils/format";
import type { Reply } from "../../types/comment";

import "./CommentItem.scss";

export interface CommentAbilities {
  username: string | undefined;
  canModerate: boolean;
  onReply: () => void;
  onEdit: (id: number, body: string) => Promise<unknown>;
  onDelete: (id: number) => void;
}

interface CommentItemProps extends CommentAbilities {
  comment: Reply;
  isFresh: boolean;
}

export default function CommentItem(props: CommentItemProps) {
  const { comment, isFresh, username, canModerate, onReply, onEdit, onDelete } = props;
  const { author } = comment;

  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!author) {
    return <div className="comment comment--removed">This comment was removed.</div>;
  }

  const isOwn = author.username === username;

  return (
    <article className={`comment ${isFresh ? "comment--fresh" : ""}`}>
      <Avatar name={author.name} image={author.avatar} />

      <div className="comment__content">
        <header>
          <Link to={`/authors/${author.username}`}>{author.name}</Link>
          <time dateTime={comment.created_at}>
            {formatTime(comment.created_at)}
            {comment.is_edited && ", edited"}
          </time>
        </header>

        {editing ? (
          <CommentForm
            autoFocus
            submitLabel="Save"
            label="Edit your comment"
            initialBody={comment.body}
            onCancel={() => setEditing(false)}
            onSubmit={async (body) => {
              await onEdit(comment.id, body);
              setEditing(false);
            }}
          />
        ) : (
          <>
            <div
              className="comment__body"
              dangerouslySetInnerHTML={{ __html: comment.body_html }}
            />

            <button type="button" className="comment__reply" onClick={onReply}>
              Reply
            </button>
          </>
        )}
      </div>

      {(isOwn || canModerate) && !editing && (
        <button
          type="button"
          className="icon-button"
          aria-label={`Options for the comment by ${author.name}`}
          onClick={() => setMenuOpen(true)}
        >
          <EllipsisVertical aria-hidden="true" />
        </button>
      )}

      {menuOpen && (
        <Sheet title="Comment" onClose={() => setMenuOpen(false)}>
          <div className="sheet-menu">
            {isOwn && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setEditing(true);
                }}
              >
                <Pencil aria-hidden="true" />
                Edit
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete(comment.id);
              }}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </button>
          </div>
        </Sheet>
      )}
    </article>
  );
}
