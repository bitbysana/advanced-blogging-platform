export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  bio: string;
  avatar: string | null;
  is_staff: boolean;
  date_joined: string;
}

export interface Session {
  access: string;
  refresh: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  password: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export type ProfileRequest = Pick<User, "username" | "first_name" | "last_name" | "bio">;
