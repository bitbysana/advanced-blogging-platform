import { Navigate, Outlet, useLocation } from "react-router-dom";

import Spinner from "../common/spinner";
import { useAuth } from "../../hooks/use-auth";
import { ErrorMessage } from "../common/state-message";

export default function RequireAuth() {
  const location = useLocation();
  const { user, isLoading, isError, refetch } = useAuth();

  if (isLoading) return <Spinner label="Loading your account" />;
  if (isError && !user) return <ErrorMessage error={null} onRetry={refetch} />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return <Outlet />;
}
