export type TaskStatus = "new" | "in_progress" | "done" | "blocked";

export type Task = {
  id: string;
  status: TaskStatus;
};

export type TaskEvent =
  | { type: "hello"; now: number }
  | { type: "snapshot"; tasks: Task[] }
  | { type: "task_created"; task: Task }
  | { type: "task_updated"; task: Task }
  | { type: "task_deleted"; id: string };

