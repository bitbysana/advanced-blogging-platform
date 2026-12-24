import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import "./AuthShell.scss";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="auth">
      <div className="auth__art" aria-hidden="true" />

      <div className="auth__panel">
        <header>
          <Link to="/" aria-label="Marginalia home">
            <img src="/logo.svg" alt="" />
          </Link>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>

        <div className="auth__form block">{children}</div>
      </div>
    </main>
  );
}
