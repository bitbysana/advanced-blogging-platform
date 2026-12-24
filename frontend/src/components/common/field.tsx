import { useId } from "react";
import type { ChangeEvent, InputHTMLAttributes } from "react";

import "./Field.scss";

type FieldElement = HTMLInputElement & HTMLTextAreaElement;

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: string;
  hint?: string;
  error?: string;
  multiline?: boolean;
  onChange: (event: ChangeEvent<FieldElement>) => void;
}

export default function Field({ label, hint, error, multiline, ...props }: FieldProps) {
  const id = useId();
  const message = error ?? hint;
  const Control = (multiline ? "textarea" : "input") as "input";

  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>

      <Control
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-message` : undefined}
        onChange={(event) => props.onChange(event as ChangeEvent<FieldElement>)}
      />

      {message && (
        <p id={`${id}-message`} role={error ? "alert" : undefined}>
          {message}
        </p>
      )}
    </div>
  );
}
