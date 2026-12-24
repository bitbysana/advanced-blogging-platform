import { X } from "lucide-react";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";

import "./TagInput.scss";

interface TagInputProps {
  tags: string[];
  error?: string;
  onChange: (tags: string[]) => void;
}

const MAX_TAGS = 5;

export default function TagInput({ tags, error, onChange }: TagInputProps) {
  const id = useId();
  const [text, setText] = useState("");

  const add = (value: string) => {
    const names = value.split(",").map((name) => name.trim());
    const known = new Set(tags.map((tag) => tag.toLowerCase()));

    const fresh = names.filter((name) => {
      const key = name.toLowerCase();
      if (!name || known.has(key)) return false;

      known.add(key);
      return true;
    });

    if (fresh.length) onChange([...tags, ...fresh].slice(0, MAX_TAGS));
    setText("");
  };

  const handleKey = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      add(text);
    }

    if (event.key === "Backspace" && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      <label htmlFor={id}>Tags</label>

      <div className="tag-input">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className="chip"
            onClick={() => onChange(tags.filter((item) => item !== tag))}
          >
            {tag}
            <X aria-hidden="true" />
            <span className="visually-hidden">Remove tag</span>
          </button>
        ))}

        {tags.length < MAX_TAGS && (
          <input
            id={id}
            value={text}
            maxLength={30}
            placeholder={tags.length ? "Add another" : "Add a tag"}
            aria-describedby={`${id}-message`}
            onKeyDown={handleKey}
            onBlur={() => add(text)}
            onChange={({ target }) =>
              target.value.includes(",") ? add(target.value) : setText(target.value)
            }
          />
        )}
      </div>

      <p id={`${id}-message`}>{error ?? "Up to five. Press Enter or a comma after each one."}</p>
    </div>
  );
}
