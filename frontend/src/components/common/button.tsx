import type { ButtonHTMLAttributes } from "react";

import Spinner from "./spinner";

import "./Button.scss";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  busy?: boolean;
  tone?: "primary" | "neutral" | "danger";
}

export default function Button({
  busy = false,
  children,
  className = "",
  disabled,
  tone = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-busy={busy}
      disabled={disabled || busy}
      className={`button button--${tone} ${className}`}
    >
      {busy && <Spinner />}
      {children}
    </button>
  );
}
