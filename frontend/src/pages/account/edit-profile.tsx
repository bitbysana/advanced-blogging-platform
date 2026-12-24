import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { User } from "../../types/auth";
import { useAuth } from "../../hooks/use-auth";
import { useToast } from "../../hooks/use-toast";
import Field from "../../components/common/field";
import Avatar from "../../components/common/avatar";
import Button from "../../components/common/button";
import AppBar from "../../components/layout/app-bar";
import type { FieldErrors } from "../../types/common";
import { authRepository } from "../../repositories/auth";
import ImagePicker from "../../components/common/image-picker";
import { getErrorMessage, getFieldErrors } from "../../utils/errors";

import "./Account.scss";

function ProfileForm({ user }: { user: User }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const { setUser } = useAuth();
  const queryClient = useQueryClient();

  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [errors, setErrors] = useState<FieldErrors>({});

  const updateUser = (next: User) => {
    setUser(next);
    ["author", "post", "posts", "comments"].forEach((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    );
  };

  const saveProfile = useMutation({
    mutationFn: authRepository.updateProfile,
    onError: (error) => setErrors(getFieldErrors(error)),
    onSuccess: (next) => {
      updateUser(next);
      showToast("Profile saved");
      navigate("/account");
    },
  });

  const saveAvatar = useMutation({
    mutationFn: (file: File | null) =>
      file ? authRepository.uploadAvatar(file) : authRepository.removeAvatar(),
    onSuccess: updateUser,
    onError: (error) => showToast(getErrorMessage(error)),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    saveProfile.mutate({ first_name: firstName, last_name: lastName, username, bio });
  };

  return (
    <form className="account account__form block" onSubmit={submit}>
      <div className="account__avatar">
        <Avatar name={`${firstName} ${lastName}`} image={user.avatar} size="large" />

        <ImagePicker busy={saveAvatar.isPending} onPick={saveAvatar.mutate}>
          Choose Photo
        </ImagePicker>

        {user.avatar && (
          <Button
            tone="neutral"
            disabled={saveAvatar.isPending}
            onClick={() => saveAvatar.mutate(null)}
          >
            Remove
          </Button>
        )}
      </div>

      {errors.detail && (
        <p className="form-error" role="alert">
          {errors.detail}
        </p>
      )}

      <Field
        required
        maxLength={30}
        label="First Name"
        value={firstName}
        error={errors.first_name}
        autoComplete="given-name"
        onChange={(event) => setFirstName(event.target.value)}
      />

      <Field
        maxLength={30}
        label="Last Name"
        value={lastName}
        error={errors.last_name}
        autoComplete="family-name"
        onChange={(event) => setLastName(event.target.value)}
      />

      <Field
        required
        label="Username"
        value={username}
        maxLength={30}
        autoCapitalize="none"
        error={errors.username}
        pattern="[a-z0-9_]{3,30}"
        hint="This is part of the address of your author page."
        onChange={(event) => setUsername(event.target.value.toLowerCase())}
      />

      <Field
        multiline
        label="Bio"
        value={bio}
        maxLength={280}
        error={errors.bio}
        hint={`${280 - bio.length} characters left`}
        onChange={(event) => setBio(event.target.value)}
      />

      <Button type="submit" className="account__save" busy={saveProfile.isPending}>
        Save Profile
      </Button>
    </form>
  );
}

export default function EditProfile() {
  const { user } = useAuth();

  return (
    <>
      <title>Edit Profile | Marginalia</title>
      <AppBar back="/account" title="Edit Profile" />
      {user && <ProfileForm user={user} />}
    </>
  );
}
