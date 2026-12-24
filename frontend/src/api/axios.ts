import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";

import { isExpired, session } from "./session";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/";

interface RetryConfig extends InternalAxiosRequestConfig {
  retried?: boolean;
}

const api = axios.create({ baseURL: API_URL });

let refreshing: Promise<string | null> | null = null;

const requestTokens = async (staleAccess: string | null) => {
  const access = session.getAccess();
  const refresh = session.getRefresh();

  if (!refresh) return null;
  if (access && access !== staleAccess && !isExpired(access)) return access;

  try {
    const { data } = await axios.post(`${API_URL}auth/refresh/`, { refresh });
    session.save(data.access, data.refresh);

    return data.access as string;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      session.clear();
      return null;
    }

    throw error;
  }
};

const refreshAccess = (staleAccess: string | null) => {
  const run = async () => {
    if (!navigator.locks) return requestTokens(staleAccess);

    return navigator.locks.request("refresh-token", () => requestTokens(staleAccess));
  };

  refreshing ??= run().finally(() => {
    refreshing = null;
  });

  return refreshing;
};

export const getValidAccess = async () => {
  const access = session.getAccess();

  if (!access) return null;

  return isExpired(access) ? refreshAccess(access) : access;
};

api.interceptors.request.use((config) => {
  const access = session.getAccess();

  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }

  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  const config: RetryConfig | undefined = error.config;
  const sent = config?.headers.Authorization;

  if (error.response?.status !== 401 || !config || !sent || config.retried) {
    throw error;
  }

  const access = await refreshAccess(String(sent).replace("Bearer ", ""));

  if (!access && config.method !== "get") {
    throw error;
  }

  config.retried = true;
  config.headers.delete("Authorization");

  return api(config);
});

export default api;
