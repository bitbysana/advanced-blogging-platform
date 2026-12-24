import axios from "axios";

import type { FieldErrors } from "../types/common";

const FALLBACK = "Something went wrong. Please try again.";

const firstText = (value: unknown): string | undefined => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return firstText(Object.values(value)[0]);
};

export const getFieldErrors = (error: unknown): FieldErrors => {
  if (!axios.isAxiosError(error)) return { detail: FALLBACK };

  if (!error.response) {
    return { detail: "The server cannot be reached. Check your connection and try again." };
  }

  const { status, headers, data } = error.response;

  if (status === 429) {
    const seconds = headers["retry-after"] ?? "a few";
    return { detail: `Too many attempts. Try again in ${seconds} seconds.` };
  }

  if (!data?.data || typeof data.data !== "object") return { detail: FALLBACK };

  return Object.fromEntries(
    Object.entries(data.data).map(([name, value]) => [name, firstText(value) ?? FALLBACK]),
  );
};

export const getErrorMessage = (error: unknown) =>
  Object.values(getFieldErrors(error))[0] ?? FALLBACK;

export const isNotFound = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 404;
