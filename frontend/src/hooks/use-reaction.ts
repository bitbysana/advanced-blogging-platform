import { useNavigate, useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";
import type { PostDetail } from "../types/post";
import { getErrorMessage } from "../utils/errors";
import { postRepository } from "../repositories/post";

type ReactionKind = "like" | "bookmark";

const applyReaction = (post: PostDetail, kind: ReactionKind, active: boolean): PostDetail => {
  if (kind === "bookmark") return { ...post, is_bookmarked: active };

  const change = Number(active) - Number(post.is_liked);

  return { ...post, is_liked: active, like_count: post.like_count + change };
};

export const useReaction = (post: PostDetail, kind: ReactionKind) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const queryClient = useQueryClient();

  const queryKey = ["post", post.slug];
  const active = kind === "like" ? post.is_liked : post.is_bookmarked;

  const update = (next: boolean) =>
    queryClient.setQueryData<PostDetail>(
      queryKey,
      (current) => current && applyReaction(current, kind, next),
    );

  const { mutate, isPending } = useMutation({
    mutationFn: (next: boolean) => postRepository.react(post.slug, kind, next),
    onMutate: update,
    onError: (error, next) => {
      update(!next);
      showToast(getErrorMessage(error));
    },
    onSuccess: (_, next) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["saved"] });

      if (kind === "bookmark" && next) {
        showToast("Post saved", { label: "View Saved", onSelect: () => navigate("/saved") });
      }
    },
  });

  const toggle = () => {
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    if (!isPending) mutate(!active);
  };

  return { active, toggle };
};
