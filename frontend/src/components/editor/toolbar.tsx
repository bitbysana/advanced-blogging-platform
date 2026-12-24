import type { LucideIcon } from "lucide-react";
import { Bold, Code, Heading2, Italic, Link, List, ListOrdered, TextQuote } from "lucide-react";

import type { Format } from "../../utils/markdown";

import "./Toolbar.scss";

const TOOLS: { format: Format; label: string; icon: LucideIcon }[] = [
  { format: "heading", label: "Heading", icon: Heading2 },
  { format: "bold", label: "Bold", icon: Bold },
  { format: "italic", label: "Italic", icon: Italic },
  { format: "link", label: "Link", icon: Link },
  { format: "list", label: "Bulleted list", icon: List },
  { format: "numbers", label: "Numbered list", icon: ListOrdered },
  { format: "quote", label: "Quote", icon: TextQuote },
  { format: "code", label: "Code", icon: Code },
];

export default function Toolbar({ onFormat }: { onFormat: (format: Format) => void }) {
  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {TOOLS.map(({ format, label, icon: Icon }) => (
        <button
          key={format}
          type="button"
          title={label}
          aria-label={label}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => onFormat(format)}
        >
          <Icon aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
