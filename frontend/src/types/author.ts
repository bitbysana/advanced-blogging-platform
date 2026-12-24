export interface AuthorSummary {
  username: string;
  name: string;
  avatar: string | null;
}

export interface Author extends AuthorSummary {
  bio: string;
  date_joined: string;
  post_count: number;
}
