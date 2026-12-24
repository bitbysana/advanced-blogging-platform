import { useCallback, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { session } from "../api/session";
import type { Session, User } from "../types/auth";
import { authRepository } from "../repositories/auth";

const USER_KEY = ["me"];

export const useAuth = () => {
  const queryClient = useQueryClient();
  const signedIn = useSyncExternalStore(session.subscribe, () => session.getRefresh() !== null);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: USER_KEY,
    queryFn: authRepository.getCurrentUser,
    enabled: signedIn,
    staleTime: 5 * 60_000,
  });

  const signIn = useCallback(
    ({ access, refresh, user }: Session) => {
      queryClient.clear();
      queryClient.setQueryData(USER_KEY, user);
      session.save(access, refresh);
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    const refresh = session.getRefresh();

    if (refresh) {
      await authRepository.logout(refresh).catch(() => null);
    }

    session.clear();
    queryClient.clear();
  }, [queryClient]);

  const setUser = useCallback(
    (user: User) => queryClient.setQueryData(USER_KEY, user),
    [queryClient],
  );

  return {
    user: signedIn ? (data ?? null) : null,
    isLoading: signedIn && isPending,
    isError: signedIn && isError,
    refetch,
    signIn,
    signOut,
    setUser,
  };
};
