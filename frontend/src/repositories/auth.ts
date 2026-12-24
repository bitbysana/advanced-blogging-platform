import api from "../api/axios";
import type {
  ChangePasswordRequest,
  ProfileRequest,
  RegisterRequest,
  Session,
  User,
} from "../types/auth";

export const authRepository = {
  register: (data: RegisterRequest) =>
    api.post<Session>("auth/register/", data).then((res) => res.data),

  login: (email: string, password: string) =>
    api.post<Session>("auth/login/", { email, password }).then((res) => res.data),

  logout: (refresh: string) => api.post("auth/logout/", { refresh }),

  getCurrentUser: () => api.get<User>("auth/me/").then((res) => res.data),

  updateProfile: (data: ProfileRequest) =>
    api.patch<User>("auth/me/", data).then((res) => res.data),

  uploadAvatar: (image: File) =>
    api.postForm<User>("auth/me/avatar/", { image }).then((res) => res.data),

  removeAvatar: () => api.delete<User>("auth/me/avatar/").then((res) => res.data),

  changePassword: (data: ChangePasswordRequest) =>
    api.post<Session>("auth/change-password/", data).then((res) => res.data),
};
