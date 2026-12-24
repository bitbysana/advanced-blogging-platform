export interface Page<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type CursorPage<T> = Omit<Page<T>, "count">;

export type FieldErrors = Record<string, string>;
