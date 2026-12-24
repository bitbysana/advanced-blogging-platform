import { API_URL, getValidAccess } from "./axios";
import type { CommentEvent, StreamStatus } from "../types/comment";

interface StreamHandlers {
  onEvent: (event: CommentEvent) => void;
  onStatus: (status: StreamStatus) => void;
}

const FIRST_DELAY = 1_000;
const LONGEST_DELAY = 30_000;
const TYPING_INTERVAL = 2_500;
const POST_NOT_FOUND = 4404;

const getSocketUrl = (slug: string) => {
  const url = new URL(`/ws/posts/${slug}/comments/`, new URL(API_URL, window.location.href));
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

  return url;
};

export const openCommentStream = (slug: string, { onEvent, onStatus }: StreamHandlers) => {
  let attempts = 0;
  let lastTyping = 0;
  let stopped = false;
  let connecting = false;
  let socket: WebSocket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const retryLater = () => {
    if (stopped) return;

    const delay = Math.min(FIRST_DELAY * 2 ** attempts, LONGEST_DELAY);
    attempts += 1;
    onStatus("polling");
    timer = setTimeout(connect, delay * (0.75 + Math.random() / 2));
  };

  const connect = async () => {
    clearTimeout(timer);
    connecting = true;

    try {
      const access = await getValidAccess();
      if (stopped) return;

      const protocols = access ? ["comments", `bearer.${access}`] : ["comments"];
      socket = new WebSocket(getSocketUrl(slug), protocols);
    } catch {
      retryLater();
      return;
    } finally {
      connecting = false;
    }

    socket.onmessage = ({ data }) => {
      const event: CommentEvent = JSON.parse(data);

      if (event.type === "ready") {
        attempts = 0;
        onStatus("live");
      }

      onEvent(event);
    };

    socket.onclose = ({ code }) => {
      socket = null;

      if (code === POST_NOT_FOUND) {
        onStatus("polling");
        return;
      }

      retryLater();
    };
  };

  const reconnectNow = () => {
    if (stopped || connecting || socket || document.hidden) return;

    attempts = 0;
    connect();
  };

  window.addEventListener("online", reconnectNow);
  document.addEventListener("visibilitychange", reconnectNow);
  connect();

  return {
    sendTyping() {
      if (socket?.readyState !== WebSocket.OPEN) return;
      if (Date.now() - lastTyping < TYPING_INTERVAL) return;

      lastTyping = Date.now();
      socket.send(JSON.stringify({ type: "typing" }));
    },

    close() {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener("online", reconnectNow);
      document.removeEventListener("visibilitychange", reconnectNow);

      if (socket) {
        socket.onclose = null;
        socket.onmessage = null;
        socket.close();
      }
    },
  };
};
