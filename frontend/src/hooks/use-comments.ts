import { useCallback } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

import type { PostDetail } from "../types/post";
import type { CommentChange } from "../types/comment";
import type { CommentPages } from "../utils/comments";
import { applyCommentChange } from "../utils/comments";
import { commentRepository } from "../repositories/comment";

export const useComments = (slug: string) => {
  const queryClient = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: ["comments", slug],
    queryFn: ({ pageParam }) => commentRepository.list(slug, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ next }) =>
      next ? (new URL(next).searchParams.get("cursor") ?? undefined) : undefined,
  });

  const applyChange = useCallback(
    (change: CommentChange) => {
      queryClient.setQueryData<CommentPages>(
        ["comments", slug],
        (data) => data && applyCommentChange(data, change),
      );

      queryClient.setQueryData<PostDetail>(
        ["post", slug],
        (post) => post && { ...post, comment_count: change.comment_count },
      );
    },
    [queryClient, slug],
  );

  const reload = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["comments", slug] });
    queryClient.invalidateQueries({ queryKey: ["post", slug] });
  }, [queryClient, slug]);

  return {
    comments: query.data?.pages.flatMap((page) => page.results) ?? [],
    query,
    applyChange,
    reload,
  };
};
