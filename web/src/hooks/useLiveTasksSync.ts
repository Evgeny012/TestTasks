import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Task, TaskEvent } from "../types";
import { subscribeToTaskEvents } from "../api/events";

export const tasksKey = ["tasks"] as const;

function applyEvent(prev: Task[] | undefined, ev: TaskEvent): Task[] | undefined {
  if (!prev && ev.type !== "snapshot") return prev;

  switch (ev.type) {
    case "snapshot":
      return ev.tasks;
    case "task_created": {
      const next = prev ? [...prev] : [];
      next.push(ev.task);
      return next;
    }
    case "task_updated": {
      if (!prev) return prev;
      return prev.map((t) => (t.id === ev.task.id ? ev.task : t));
    }
    case "task_deleted": {
      if (!prev) return prev;
      return prev.filter((t) => t.id !== ev.id);
    }
    case "hello":
    default:
      return prev;
  }
}

export function useLiveTasksSync() {
  const qc = useQueryClient();

  useEffect(() => {
    return subscribeToTaskEvents((ev) => {
      qc.setQueryData<Task[] | undefined>(tasksKey, (prev) => applyEvent(prev, ev));
    });
  }, [qc]);
}

