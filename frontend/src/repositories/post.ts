import api from "../api/axios";
import type { Page } from "../types/common";
import type {
  Post,
  PostDetail,
  PostFilters,
  PostPreview,
  PostRequest,
  PostStats,
  PostStatus,
  Reaction,
} from "../types/post";

type ReactionKind = "like" | "bookmark";

export const postRepository = {
  list: (filters: PostFilters) =>
    api.get<Page<Post>>("posts/", { params: filters }).then((res) => res.data),

  get: (slug: string) => api.get<PostDetail>(`posts/${slug}/`).then((res) => res.data),

  create: (data: PostRequest) => api.post<PostDetail>("posts/", data).then((res) => res.data),

  update: (slug: string, data: Partial<PostRequest>) =>
    api.patch<PostDetail>(`posts/${slug}/`, data).then((res) => res.data),

  remove: (slug: string) => api.delete(`posts/${slug}/`),

  uploadCover: (slug: string, image: File) =>
    api.postForm<PostDetail>(`posts/${slug}/cover/`, { image }).then((res) => res.data),

  removeCover: (slug: string) =>
    api.delete<PostDetail>(`posts/${slug}/cover/`).then((res) => res.data),

  react: (slug: string, kind: ReactionKind, active: boolean) =>
    api
      .request<Reaction>({ url: `posts/${slug}/${kind}/`, method: active ? "post" : "delete" })
      .then((res) => res.data),

  preview: (body: string) => api.post<PostPreview>("preview/", { body }).then((res) => res.data),

  listOwn: (status: PostStatus, page: number) =>
    api.get<Page<Post>>("dashboard/posts/", { params: { status, page } }).then((res) => res.data),

  getStats: () => api.get<PostStats>("dashboard/stats/").then((res) => res.data),

  listSaved: (page: number) =>
    api.get<Page<Post>>("bookmarks/", { params: { page } }).then((res) => res.data),
};
