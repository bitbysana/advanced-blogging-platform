import { useState } from "react";
import type { FormEvent } from "react";

import Button from "../common/button";
import { getErrorMessage } from "../../utils/errors";

import "./CommentForm.scss";

interface CommentFormProps {
  label: string;
  submitLabel: string;
  initialBody?: string;
  autoFocus?: boolean;
  onTyping?: () => void;
  onCancel?: () => void;
  onSubmit: (body: string) => Promise<unknown>;
}

const MAX_LENGTH = 2000;

export default function CommentForm(props: CommentFormProps) {
  const { label, submitLabel, initialBody = "", autoFocus, onTyping, onCancel, onSubmit } = props;

  const [body, setBody] = useState(initialBody);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    setBusy(true);
    setError("");

    try {
      await onSubmit(body.trim());
      setBody("");
      form.querySelector<HTMLElement>(":focus")?.blur();
    } catch (reason) {
      setError(getErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={submit}>
      <textarea
        value={body}
        aria-label={label}
        placeholder={label}
        autoFocus={autoFocus}
        maxLength={MAX_LENGTH}
        onChange={(event) => {
          setBody(event.target.value);
          onTyping?.();
        }}
      />

      {error && <p role="alert">{error}</p>}

      <div className="comment-form__actions">
        {onCancel && (
          <Button tone="neutral" onClick={onCancel}>
            Cancel
          </Button>
        )}

        <Button type="submit" busy={busy} disabled={!body.trim()}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
