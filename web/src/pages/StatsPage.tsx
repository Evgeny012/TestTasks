import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { TaskStatus } from "../types";
import { getTasks } from "../api/tasks";
import { tasksKey } from "../hooks/useLiveTasksSync";

const STATUSES: TaskStatus[] = ["new", "in_progress", "done", "blocked"];

export function StatsPage() {
  const { data: tasks = [], isLoading, isError, error } = useQuery({
    queryKey: tasksKey,
    queryFn: getTasks,
  });

  const counts = useMemo(() => {
    const c: Record<TaskStatus, number> = { new: 0, in_progress: 0, done: 0, blocked: 0 };
    for (const t of tasks) c[t.status] += 1;
    return c;
  }, [tasks]);

  return (
    <section className="mt-5 grid gap-4">
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">Статистика</div>
            <div className="text-xs text-slate-300">Счётчики пересчитываются от текущего состояния задач.</div>
          </div>
          {!isLoading && !isError && (
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              Всего задач: {tasks.length}
            </span>
          )}
        </div>

        {isLoading && <div className="text-xs text-slate-300">Загружаем…</div>}
        {isError && (
          <div className="text-xs text-rose-300">
            Ошибка: {error instanceof Error ? error.message : "unknown"}. Проверь, что запущен `server` на порту 4000.
          </div>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {STATUSES.map((s) => (
              <div key={s} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-slate-300">{s}</div>
                <div className="mt-2 text-3xl font-bold tracking-tight">{counts[s]}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

