import type { TaskEvent } from "../types";

export function subscribeToTaskEvents(onEvent: (event: TaskEvent) => void) {
  const es = new EventSource("/api/events");

  es.onmessage = (msg) => {
    try {
      onEvent(JSON.parse(msg.data) as TaskEvent);
    } catch {
      // ignore
    }
  };

  return () => es.close();
}

