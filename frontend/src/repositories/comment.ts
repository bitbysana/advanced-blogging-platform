import api from "../api/axios";
import type { Comment } from "../types/comment";
import type { CursorPage } from "../types/common";

export const commentRepository = {
  list: (slug: string, cursor?: string) =>
    api
      .get<CursorPage<Comment>>(`posts/${slug}/comments/`, { params: { cursor } })
      .then((res) => res.data),

  create: (slug: string, body: string, parent: number | null) =>
    api.post<Comment>(`posts/${slug}/comments/`, { body, parent }).then((res) => res.data),

  update: (id: number, body: string) =>
    api.patch<Comment>(`comments/${id}/`, { body }).then((res) => res.data),

  remove: (id: number) => api.delete(`comments/${id}/`),
};
