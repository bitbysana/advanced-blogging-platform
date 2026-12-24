import { PenLine } from "lucide-react";
import { Link } from "react-router-dom";

import "./WriteButton.scss";

export default function WriteButton() {
  return (
    <Link to="/write" className="write-button" aria-label="Write a post">
      <PenLine aria-hidden="true" />
    </Link>
  );
}
