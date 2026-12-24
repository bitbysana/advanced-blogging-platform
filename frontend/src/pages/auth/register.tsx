import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/use-auth";
import Field from "../../components/common/field";
import Button from "../../components/common/button";
import { getFieldErrors } from "../../utils/errors";
import type { FieldErrors } from "../../types/common";
import type { RegisterRequest } from "../../types/auth";
import { authRepository } from "../../repositories/auth";
import AuthShell from "../../components/layout/auth-shell";

const EMPTY: RegisterRequest = {
  email: "",
  username: "",
  first_name: "",
  last_name: "",
  password: "",
};

export default function Register() {
  const location = useLocation();
  const { user, signIn } = useAuth();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  const bind = (name: keyof RegisterRequest) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: ({ target }: ChangeEvent<HTMLInputElement>) =>
      setForm({
        ...form,
        [name]: name === "username" ? target.value.toLowerCase() : target.value,
      }),
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});

    try {
      signIn(await authRepository.register(form));
    } catch (error) {
      setErrors(getFieldErrors(error));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create Account" subtitle="One account to write, comment and save posts.">
      <title>Create Account | Marginalia</title>

      <form onSubmit={submit}>
        {errors.detail && (
          <p className="form-error" role="alert">
            {errors.detail}
          </p>
        )}

        <div className="auth__names">
          <Field
            required
            maxLength={30}
            label="First Name"
            autoComplete="given-name"
            {...bind("first_name")}
          />
          <Field
            maxLength={30}
            label="Last Name"
            autoComplete="family-name"
            {...bind("last_name")}
          />
        </div>

        <Field
          required
          minLength={3}
          maxLength={30}
          label="Username"
          autoCapitalize="none"
          autoComplete="username"
          pattern="[a-z0-9_]{3,30}"
          hint="Lowercase letters, numbers and underscores."
          {...bind("username")}
        />

        <Field required type="email" label="Email" autoComplete="email" {...bind("email")} />

        <Field
          required
          minLength={8}
          type="password"
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters."
          {...bind("password")}
        />

        <Button type="submit" busy={busy}>
          Create Account
        </Button>

        <p className="auth__switch">
          Already have an account?{" "}
          <Link to="/login" state={location.state}>
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
