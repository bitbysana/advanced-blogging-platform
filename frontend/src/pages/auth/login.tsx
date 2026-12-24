import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/use-auth";
import Field from "../../components/common/field";
import Button from "../../components/common/button";
import { getErrorMessage } from "../../utils/errors";
import { authRepository } from "../../repositories/auth";
import AuthShell from "../../components/layout/auth-shell";

export default function Login() {
  const location = useLocation();
  const { user, signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      signIn(await authRepository.login(email, password));
    } catch (reason) {
      setError(getErrorMessage(reason));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome Back" subtitle="Log in to write, comment and save posts.">
      <title>Log In | Marginalia</title>

      <form onSubmit={submit}>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <Field
          required
          type="email"
          label="Email"
          value={email}
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
        />

        <Field
          required
          type="password"
          label="Password"
          value={password}
          autoComplete="current-password"
          onChange={(event) => setPassword(event.target.value)}
        />

        <Button type="submit" busy={busy}>
          Log In
        </Button>

        <p className="auth__switch">
          New here?{" "}
          <Link to="/register" state={location.state}>
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
