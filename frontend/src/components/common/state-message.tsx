import type { ReactNode } from "react";
import { CloudOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import Button from "./button";
import { getErrorMessage } from "../../utils/errors";

import "./StateMessage.scss";

interface StateMessageProps {
  title: string;
  text: string;
  icon: LucideIcon;
  children?: ReactNode;
}

interface ErrorMessageProps {
  error: unknown;
  onRetry: () => void;
}

export default function StateMessage({ title, text, icon: Icon, children }: StateMessageProps) {
  return (
    <div className="state-message">
      <Icon aria-hidden="true" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  return (
    <StateMessage icon={CloudOff} title="This Did Not Load" text={getErrorMessage(error)}>
      <Button onClick={onRetry}>Try Again</Button>
    </StateMessage>
  );
}
