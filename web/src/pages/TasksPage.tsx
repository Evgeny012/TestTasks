import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { TaskStatus } from "../types";
import { getTasks } from "../api/tasks";
import { tasksKey } from "../hooks/useLiveTasksSync";

const ALL: TaskStatus | "all" = "all";

const STATUSES: TaskStatus[] = ["new", "in_progress", "done", "blocked"];
const dotClass: Record<TaskStatus, string> = {
  new: "bg-blue-400",
  in_progress: "bg-amber-400",
  done: "bg-emerald-400",
  blocked: "bg-rose-400",
};

export function TasksPage() {
  const { data: tasks = [], isLoading, isError, error } = useQuery({
    queryKey: tasksKey,
    queryFn: getTasks,
  });
  const [filter, setFilter] = useState<TaskStatus | "all">(ALL);

  const filtered = useMemo(() => {
    if (filter === "all") return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  return (
    <section className="mt-5 grid gap-4">
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">Список задач</div>
            <div className="text-xs text-slate-300">REST для initial load + SSE для live обновлений.</div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
            <span className="text-slate-300">Фильтр</span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as TaskStatus | "all")}
              className="rounded-lg border border-white/10 bg-slate-950/60 px-2 py-1 text-xs outline-none"
            >
              <option value="all">all</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading && <div className="text-xs text-slate-300">Загружаем…</div>}
        {isError && (
          <div className="text-xs text-rose-300">
            Ошибка: {error instanceof Error ? error.message : "unknown"}. Проверь, что запущен `server` на порту 4000.
          </div>
        )}

        {!isLoading && !isError && (
          <>
            <div className="mb-3 text-xs text-slate-300">
              Всего: <b className="text-slate-100">{tasks.length}</b>, показано:{" "}
              <b className="text-slate-100">{filtered.length}</b>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs text-slate-300">
                    <th className="w-[60%] py-2 pr-2 font-medium">id</th>
                    <th className="py-2 font-medium">status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr key={t.id} className="border-b border-white/5">
                      <td className="py-2 pr-2 font-mono text-xs">{t.id}</td>
                      <td className="py-2">
                        <span className="inline-flex items-center gap-2">
                          <span className={`h-2.5 w-2.5 rounded-full ${dotClass[t.status]}`} />
                          <span className="text-sm">{t.status}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={2} className="py-3 text-xs text-slate-300">
                        Пока нет задач (или фильтр всё отфильтровал).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

