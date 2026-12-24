import { Map } from "lucide-react";
import { Link } from "react-router-dom";

import AppBar from "../../components/layout/app-bar";
import StateMessage from "../../components/common/state-message";

export default function NotFound() {
  return (
    <>
      <title>Page Not Found | Marginalia</title>
      <AppBar back="/" title="Page Not Found" />

      <StateMessage
        icon={Map}
        title="This Page Does Not Exist"
        text="The address may be old, or have a typing mistake."
      >
        <Link to="/" className="button button--primary">
          Go Home
        </Link>
      </StateMessage>
    </>
  );
}
