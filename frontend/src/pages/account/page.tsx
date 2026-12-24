import { Link } from "react-router-dom";
import { Bookmark, ChevronRight, KeyRound, LayoutList, LogOut, UserRoundPen } from "lucide-react";

import { useAuth } from "../../hooks/use-auth";
import Avatar from "../../components/common/avatar";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import type { Theme } from "../../hooks/use-appearance";
import Segmented from "../../components/common/segmented";
import { useAppearance } from "../../hooks/use-appearance";

import "./Account.scss";

const THEMES: { value: Theme; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const LINK_GROUPS = [
  [
    { to: "/dashboard", label: "Dashboard", icon: LayoutList },
    { to: "/saved", label: "Saved Posts", icon: Bookmark },
  ],
  [
    { to: "/account/profile", label: "Edit Profile", icon: UserRoundPen },
    { to: "/account/password", label: "Change Password", icon: KeyRound },
    { to: "/logout", label: "Log Out", icon: LogOut },
  ],
];

export default function Account() {
  const { user, isLoading } = useAuth();
  const { theme, textScale, setTheme, setTextScale } = useAppearance();

  const renderProfile = () => {
    if (isLoading) return <Spinner label="Loading your account" />;

    if (!user) {
      return (
        <div className="account__guest block">
          <h2>Join the Conversation</h2>
          <p>With an account you can write posts, comment and save things for later.</p>

          <div className="sheet-actions">
            <Link to="/login" state={{ from: "/account" }} className="button button--neutral">
              Log In
            </Link>
            <Link to="/register" state={{ from: "/account" }} className="button button--primary">
              Create Account
            </Link>
          </div>
        </div>
      );
    }

    const name = `${user.first_name} ${user.last_name}`.trim() || user.username;

    return (
      <Link to={`/authors/${user.username}`} className="account__profile block">
        <Avatar name={name} image={user.avatar} size="large" />

        <span>
          <strong>{name}</strong>
          <small>{user.email}</small>
        </span>

        <ChevronRight aria-hidden="true" />
      </Link>
    );
  };

  return (
    <>
      <title>Account | Marginalia</title>
      <AppBar expanded title="Account" />

      <div className="account">
        {renderProfile()}

        <section className="account__appearance block">
          <h2>Appearance</h2>
          <Segmented label="Theme" value={theme} options={THEMES} onChange={setTheme} />

          <label htmlFor="text-size">
            Text Size <output>{textScale}%</output>
          </label>

          <div className="account__slider">
            <span aria-hidden="true">A</span>
            <input
              id="text-size"
              type="range"
              min={90}
              max={200}
              step={10}
              value={textScale}
              onChange={(event) => setTextScale(Number(event.target.value))}
            />
            <span aria-hidden="true">A</span>
          </div>
        </section>

        {user &&
          LINK_GROUPS.map((links) => (
            <nav key={links[0].to} className="account__links block" aria-label={links[0].label}>
              {links.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to}>
                  <Icon aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
          ))}
      </div>
    </>
  );
}
