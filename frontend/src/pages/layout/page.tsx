import { useLayoutEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";

import Navigation from "../../components/layout/navigation";

import "./Layout.scss";

export default function Layout({ showTabs = true }: { showTabs?: boolean }) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div className={`layout ${showTabs ? "" : "layout--without-tabs"}`}>
      <a href="#content" className="skip-link">
        Skip to content
      </a>

      <Navigation />

      <main id="content" className="layout__content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
