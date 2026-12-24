import { useRef } from "react";
import type { ReactNode } from "react";

import Button from "./button";
import { useToast } from "../../hooks/use-toast";

interface ImagePickerProps {
  busy?: boolean;
  children: ReactNode;
  onPick: (file: File) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ImagePicker({ busy, children, onPick }: ImagePickerProps) {
  const showToast = useToast();
  const input = useRef<HTMLInputElement>(null);

  const pick = (file: File | undefined) => {
    if (!file) return;

    if (!TYPES.includes(file.type)) {
      showToast("Choose a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_BYTES) {
      showToast("The image must be 5 MB or smaller.");
      return;
    }

    onPick(file);
  };

  return (
    <>
      <input
        ref={input}
        hidden
        type="file"
        accept={TYPES.join(",")}
        onChange={(event) => {
          pick(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <Button tone="neutral" busy={busy} onClick={() => input.current?.click()}>
        {children}
      </Button>
    </>
  );
}
