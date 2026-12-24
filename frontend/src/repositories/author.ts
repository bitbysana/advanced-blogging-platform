import api from "../api/axios";
import type { Author } from "../types/author";

export const authorRepository = {
  get: (username: string) => api.get<Author>(`authors/${username}/`).then((res) => res.data),
};
