import { useCallback, useEffect, useRef, useState } from "react";

import { openCommentStream } from "../api/comment-stream";
import type { CommentChange, StreamStatus } from "../types/comment";

interface StreamOptions {
  slug: string;
  username: string | undefined;
  onReload: () => void;
  onChange: (change: CommentChange) => void;
}

const POLLING_INTERVAL = 8_000;
const TYPING_LIFETIME = 4_000;

export const useCommentStream = ({ slug, username, onReload, onChange }: StreamOptions) => {
  const stream = useRef<ReturnType<typeof openCommentStream>>(null);
  const [status, setStatus] = useState<StreamStatus>("connecting");
  const [typing, setTyping] = useState<Record<string, string>>({});

  useEffect(() => {
    const timers = new Map<string, ReturnType<typeof setTimeout>>();

    const stopTyping = (name: string) => {
      clearTimeout(timers.get(name));
      timers.delete(name);
      setTyping((current) =>
        Object.fromEntries(Object.entries(current).filter(([key]) => key !== name)),
      );
    };

    stream.current = openCommentStream(slug, {
      onStatus: setStatus,
      onEvent: (event) => {
        if (event.type === "ready") {
          onReload();
          return;
        }

        if (event.type === "typing") {
          clearTimeout(timers.get(event.username));
          timers.set(
            event.username,
            setTimeout(() => stopTyping(event.username), TYPING_LIFETIME),
          );
          setTyping((current) => ({ ...current, [event.username]: event.name }));
          return;
        }

        if (event.type === "comment.created" && event.comment.author) {
          stopTyping(event.comment.author.username);
        }

        onChange(event);
      },
    });

    return () => {
      stream.current?.close();
      timers.forEach((timer) => clearTimeout(timer));
      setTyping({});
      setStatus("connecting");
    };
  }, [slug, username, onReload, onChange]);

  useEffect(() => {
    if (status !== "polling") return;

    const timer = setInterval(() => {
      if (!document.hidden) onReload();
    }, POLLING_INTERVAL);

    return () => clearInterval(timer);
  }, [status, onReload]);

  const sendTyping = useCallback(() => stream.current?.sendTyping(), []);

  return { status, typing: Object.values(typing), sendTyping };
};
