import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "./AppBar.scss";

interface AppBarProps {
  title: string;
  subtitle?: string;
  back?: string;
  children?: ReactNode;
  expanded?: boolean;
  revealAfter?: number;
  onBack?: () => void;
}

const SNAP_POINT = 0.4;

export default function AppBar(props: AppBarProps) {
  const { title, subtitle, back, children, expanded = false, revealAfter = 0, onBack } = props;

  const navigate = useNavigate();
  const location = useLocation();
  const bar = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);

  useEffect(() => {
    const getDistance = () => (expanded ? (hero.current?.offsetHeight ?? 0) : revealAfter);

    const update = () => {
      const distance = getDistance();
      const progress = distance ? Math.min(window.scrollY / distance, 1) : 1;

      bar.current?.style.setProperty("--progress", progress.toFixed(3));
      hero.current?.style.setProperty("--progress", progress.toFixed(3));
    };

    const snap = () => {
      const distance = getDistance();
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const touch = window.matchMedia("(pointer: coarse)").matches;

      if (!expanded || !touch || window.scrollY <= 0 || window.scrollY >= distance) return;

      window.scrollTo({
        top: window.scrollY > distance * SNAP_POINT ? distance : 0,
        behavior: calm ? "auto" : "smooth",
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("scrollend", snap);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("scrollend", snap);
    };
  }, [expanded, revealAfter]);

  const goBack = () => {
    if (location.key === "default") {
      navigate(back ?? "/", { replace: true });
      return;
    }

    navigate(-1);
  };

  return (
    <>
      {expanded && (
        <header ref={hero} className="app-hero">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </header>
      )}

      <div ref={bar} className={`app-bar ${expanded ? "app-bar--expanded" : ""}`}>
        {back && (
          <button
            type="button"
            className="icon-button"
            aria-label="Back"
            onClick={onBack ?? goBack}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
        )}

        {expanded || revealAfter ? (
          <span className="app-bar__title" aria-hidden="true">
            {title}
          </span>
        ) : (
          <h1 className="app-bar__title">{title}</h1>
        )}

        <div className="app-bar__actions">{children}</div>
      </div>
    </>
  );
}
