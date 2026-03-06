import express from "express";
import cors from "cors";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const TICK_MS = process.env.TICK_MS ? Number(process.env.TICK_MS) : 900;

/** @typedef {"new"|"in_progress"|"done"|"blocked"} TaskStatus */
/** @typedef {{ id: string, status: TaskStatus }} Task */

/** @type {TaskStatus[]} */
const STATUSES = ["new", "in_progress", "done", "blocked"];

/** @type {Map<string, Task>} */
const tasks = new Map();

/** @type {Set<import("http").ServerResponse>} */
const sseClients = new Set();

function randomId() {
  // достаточно уникально для мока (в проде: uuid v4 / cuid2)
  return Math.random().toString(16).slice(2, 10) + Date.now().toString(16).slice(-6);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function broadcast(event) {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      // если клиент отвалился — подчистим в обработчике close
    }
  }
}

function asArray() {
  return Array.from(tasks.values());
}

function tick() {
  // создаём "живость": иногда создаём больше, чтобы список не был пустым
  const size = tasks.size;
  const r = Math.random();

  if (size < 5 || r < 0.35) {
    /** @type {Task} */
    const task = { id: randomId(), status: pick(STATUSES) };
    tasks.set(task.id, task);
    broadcast({ type: "task_created", task });
    return;
  }

  if (r < 0.8 && size > 0) {
    const task = pick(asArray());
    const nextStatus = pick(STATUSES);
    const updated = { ...task, status: nextStatus };
    tasks.set(updated.id, updated);
    broadcast({ type: "task_updated", task: updated });
    return;
  }

  if (size > 0) {
    const task = pick(asArray());
    tasks.delete(task.id);
    broadcast({ type: "task_deleted", id: task.id });
  }
}

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/tasks", (_req, res) => {
  res.json(asArray());
});

app.get("/tasks/:id", (req, res) => {
  const task = tasks.get(req.params.id);
  if (!task) {
    res.status(404).json({ error: "not_found" });
    return;
  }
  res.json(task);
});

app.get("/events", (req, res) => {
  res.status(200);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  // если стоит прокси — полезно отключить буферизацию
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  sseClients.add(res);

  // "hello" событие + текущий снимок, чтобы клиент мог быстро синхронизироваться
  res.write(`data: ${JSON.stringify({ type: "hello", now: Date.now() })}\n\n`);
  res.write(`data: ${JSON.stringify({ type: "snapshot", tasks: asArray() })}\n\n`);

  req.on("close", () => {
    sseClients.delete(res);
  });
});

const server = app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[mock-aggregator] http://localhost:${PORT} (tick=${TICK_MS}ms)`);
});

const interval = setInterval(tick, TICK_MS);

process.on("SIGINT", () => {
  clearInterval(interval);
  server.close(() => process.exit(0));
});

