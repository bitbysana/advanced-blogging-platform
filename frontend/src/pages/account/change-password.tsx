import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import { useAuth } from "../../hooks/use-auth";
import { useToast } from "../../hooks/use-toast";
import Field from "../../components/common/field";
import Button from "../../components/common/button";
import { getFieldErrors } from "../../utils/errors";
import AppBar from "../../components/layout/app-bar";
import type { FieldErrors } from "../../types/common";
import { authRepository } from "../../repositories/auth";

import "./Account.scss";

export default function ChangePassword() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  const { mutate, isPending } = useMutation({
    mutationFn: authRepository.changePassword,
    onError: (error) => setErrors(getFieldErrors(error)),
    onSuccess: (session) => {
      signIn(session);
      showToast("Password changed. Other devices were logged out.");
      navigate("/account");
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    mutate({ old_password: oldPassword, new_password: newPassword });
  };

  return (
    <>
      <title>Change Password | Marginalia</title>
      <AppBar back="/account" title="Change Password" />

      <form className="account account__form block" onSubmit={submit}>
        {errors.detail && (
          <p className="form-error" role="alert">
            {errors.detail}
          </p>
        )}

        <Field
          required
          type="password"
          label="Current Password"
          value={oldPassword}
          error={errors.old_password}
          autoComplete="current-password"
          onChange={(event) => setOldPassword(event.target.value)}
        />

        <Field
          required
          minLength={8}
          type="password"
          label="New Password"
          value={newPassword}
          error={errors.new_password}
          autoComplete="new-password"
          hint="At least 8 characters. Your other devices will be logged out."
          onChange={(event) => setNewPassword(event.target.value)}
        />

        <Button type="submit" className="account__save" busy={isPending}>
          Change Password
        </Button>
      </form>
    </>
  );
}
