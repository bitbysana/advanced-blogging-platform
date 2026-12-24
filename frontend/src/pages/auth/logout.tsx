import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/use-auth";
import Spinner from "../../components/common/spinner";

export default function Logout() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  useEffect(() => {
    signOut().then(() => navigate("/", { replace: true }));
  }, [navigate, signOut]);

  return <Spinner label="Logging out" />;
}
