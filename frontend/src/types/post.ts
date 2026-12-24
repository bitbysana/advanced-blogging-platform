import type { AuthorSummary } from "./author";

export type PostStatus = "draft" | "published";
export type PostSort = "newest" | "oldest" | "popular" | "discussed";

export interface Tag {
  name: string;
  slug: string;
  post_count?: number;
}

export interface Category {
  name: string;
  slug: string;
  description?: string;
  post_count?: number;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  summary: string;
  cover: string | null;
  author: AuthorSummary;
  category: Category | null;
  tags: Tag[];
  status: PostStatus;
  reading_minutes: number;
  published_at: string | null;
  updated_at: string;
  like_count: number;
  comment_count: number;
  is_liked: boolean;
  is_bookmarked: boolean;
}

export interface PostDetail extends Post {
  excerpt: string;
  body: string;
  body_html: string;
}

export interface PostRequest {
  title: string;
  excerpt: string;
  body: string;
  category: string | null;
  tags: string[];
  status: PostStatus;
}

export interface PostFilters {
  search?: string;
  category?: string;
  tag?: string;
  author?: string;
  sort?: string;
  page?: number;
}

export interface PostPreview {
  body_html: string;
  reading_minutes: number;
}

export interface PostStats {
  published: number;
  drafts: number;
  likes: number;
  comments: number;
  saves: number;
}

export interface Reaction {
  active: boolean;
  count: number;
}
