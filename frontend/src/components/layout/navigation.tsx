import type { LucideIcon } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { Bookmark, CircleUserRound, Compass, House, LayoutList, PenLine } from "lucide-react";

import "./Navigation.scss";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  wideOnly?: boolean;
}

const ITEMS: NavItem[] = [
  { to: "/", label: "Home", icon: House },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/dashboard", label: "Dashboard", icon: LayoutList },
  { to: "/saved", label: "Saved", icon: Bookmark, wideOnly: true },
  { to: "/account", label: "Account", icon: CircleUserRound },
];

export default function Navigation() {
  return (
    <nav className="navigation" aria-label="Main">
      <Link to="/" className="navigation__brand" aria-label="Marginalia home">
        <img src="/logo.svg" alt="" />
        <span>Marginalia</span>
      </Link>

      <Link to="/write" className="navigation__write button button--primary">
        <PenLine aria-hidden="true" />
        Write
      </Link>

      {ITEMS.map(({ to, label, icon: Icon, wideOnly }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={`navigation__item ${wideOnly ? "navigation__item--wide" : ""}`}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
