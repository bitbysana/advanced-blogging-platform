import type { AuthorSummary } from "./author";

export interface Reply {
  id: number;
  parent: number | null;
  author: AuthorSummary | null;
  body: string;
  body_html: string;
  is_edited: boolean;
  is_removed: boolean;
  created_at: string;
}

export interface Comment extends Reply {
  replies: Reply[];
}

export type CommentEvent =
  | { type: "ready" }
  | { type: "typing"; username: string; name: string }
  | { type: "comment.created"; comment: Comment; comment_count: number }
  | { type: "comment.updated"; comment: Comment; comment_count: number }
  | { type: "comment.deleted"; id: number; parent: number | null; comment_count: number };

export type CommentChange = Exclude<CommentEvent, { type: "ready" } | { type: "typing" }>;

export type StreamStatus = "connecting" | "live" | "polling";
