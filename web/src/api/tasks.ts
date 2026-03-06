import type { Task } from "../types";
import { http } from "./http";

export async function getTasks(): Promise<Task[]> {
  const { data } = await http.get<Task[]>("/tasks");
  return data;
}

export async function getTaskById(id: string): Promise<Task> {
  const { data } = await http.get<Task>(`/tasks/${encodeURIComponent(id)}`);
  return data;
}

