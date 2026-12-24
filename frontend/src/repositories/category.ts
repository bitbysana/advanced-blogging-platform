import api from "../api/axios";
import type { Category, Tag } from "../types/post";

export const categoryRepository = {
  list: () => api.get<Category[]>("categories/").then((res) => res.data),
  listTags: () => api.get<Tag[]>("tags/").then((res) => res.data),
};
