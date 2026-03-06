import { NavLink, Route, Routes } from "react-router-dom";
import { TasksPage } from "./pages/TasksPage";
import { StatsPage } from "./pages/StatsPage";
import { useLiveTasksSync } from "./hooks/useLiveTasksSync";

export function App() {
  // одна подписка на SSE на всё приложение
  useLiveTasksSync();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 backdrop-blur">
        <div className="min-w-[220px]">
          <div className="text-base font-semibold tracking-tight">Tasks</div>
          <div className="text-xs text-slate-300">Список задач и статистика с live-обновлениями</div>
        </div>
        <nav className="flex gap-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `rounded-xl border px-3 py-2 text-sm ${isActive ? "border-white/15 bg-white/5" : "border-transparent text-slate-300"}`
            }
          >
            Tasks
          </NavLink>
          <NavLink
            to="/stats"
            className={({ isActive }) =>
              `rounded-xl border px-3 py-2 text-sm ${isActive ? "border-white/15 bg-white/5" : "border-transparent text-slate-300"}`
            }
          >
            Stats
          </NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<TasksPage />} />
        <Route path="/stats" element={<StatsPage />} />
      </Routes>
    </div>
  );
}

