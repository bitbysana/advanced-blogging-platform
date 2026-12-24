import type { InfiniteData } from "@tanstack/react-query";

import type { CursorPage } from "../types/common";
import type { Comment, CommentChange, Reply } from "../types/comment";

export type CommentPages = InfiniteData<CursorPage<Comment>, string | undefined>;

type ChangeList = (comments: Comment[], pageIndex: number) => Comment[];

const mapPages = (data: CommentPages, change: ChangeList): CommentPages => ({
  ...data,
  pages: data.pages.map((page, index) => ({ ...page, results: change(page.results, index) })),
});

const mapReplies = (data: CommentPages, parent: number, change: (replies: Reply[]) => Reply[]) =>
  mapPages(data, (comments) =>
    comments.map((item) =>
      item.id === parent ? { ...item, replies: change(item.replies) } : item,
    ),
  );

const addUnique = <T extends Reply>(items: T[], item: T, atStart: boolean) => {
  if (items.some(({ id }) => id === item.id)) return items;
  return atStart ? [item, ...items] : [...items, item];
};

const without = <T extends Reply>(items: T[], id: number) => items.filter((item) => item.id !== id);

export const applyCommentChange = (data: CommentPages, event: CommentChange): CommentPages => {
  if (event.type === "comment.deleted") {
    const { id, parent } = event;

    return parent
      ? mapReplies(data, parent, (replies) => without(replies, id))
      : mapPages(data, (comments) => without(comments, id));
  }

  const { comment } = event;

  if (event.type === "comment.created") {
    return comment.parent
      ? mapReplies(data, comment.parent, (replies) => addUnique(replies, comment, false))
      : mapPages(data, (comments, index) =>
          index === 0 ? addUnique(comments, comment, true) : comments,
        );
  }

  return comment.parent
    ? mapReplies(data, comment.parent, (replies) =>
        replies.map((item) => (item.id === comment.id ? comment : item)),
      )
    : mapPages(data, (comments) =>
        comments.map((item) => (item.id === comment.id ? comment : item)),
      );
};
