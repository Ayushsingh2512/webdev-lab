"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiUrl } from "@/lib/apiBase";

type Priority = "low" | "medium" | "high";
type FilterMode = "all" | "open" | "done";

interface Task {
  _id: string;
  title: string;
  description: string;
  priority: Priority;
  done: boolean;
  createdAt: string;
  updatedAt: string;
}

const API_BASE = apiUrl(5);

const PRIORITY_STYLES: Record<Priority, string> = {
  low: "bg-slate-100 text-slate-700 border-slate-200",
  medium: "bg-amber-50 text-amber-800 border-amber-200",
  high: "bg-rose-50 text-rose-800 border-rose-200",
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export function TaskManagerClient({ token, onUnauthorized }: {
  token?: string | null;
  onUnauthorized?: () => void;
} = {}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");

  // Create form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("medium");
  const [savingId, setSavingId] = useState<string | null>(null);

  const taskRequest = useCallback(async (path: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${API_BASE}/api/tasks${path}`, { ...init, headers });
    if (response.status === 401) onUnauthorized?.();
    return response;
  }, [token, onUnauthorized]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setApiError(null);

    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (filter === "open") params.set("done", "false");
    if (filter === "done") params.set("done", "true");
    params.set("sort", "newest");
    params.set("limit", "50");

    try {
      const res = await taskRequest(`?${params}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${res.status})`);
      }
      const data = await res.json();
      setTasks(Array.isArray(data.items) ? data.items : []);
      setOffline(false);
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setApiError(err instanceof Error ? err.message : "Failed to load tasks");
      }
    } finally {
      setLoading(false);
    }
  }, [search, filter, taskRequest]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchTasks();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError("Title is required.");
      return;
    }

    setCreating(true);
    try {
      const res = await taskRequest("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const detailMsg = body.details
          ? Object.values(body.details).join(" ")
          : body.error;
        throw new Error(detailMsg || `Create failed (${res.status})`);
      }

      setTitle("");
      setDescription("");
      setPriority("medium");
      setOffline(false);
      await fetchTasks();
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setFormError(err instanceof Error ? err.message : "Could not create task");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggleDone = async (task: Task) => {
    setApiError(null);
    try {
      const res = await taskRequest(`/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !task.done }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Update failed (${res.status})`);
      }

      setOffline(false);
      await fetchTasks();
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setApiError(err instanceof Error ? err.message : "Failed to update task");
      }
    }
  };

  const startEditing = (task: Task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);
    setApiError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editTitle.trim()) {
      setApiError("Task title cannot be empty.");
      return;
    }

    setSavingId(id);
    setApiError(null);
    try {
      const res = await taskRequest(`/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          priority: editPriority,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const detailMsg = body.details
          ? Object.values(body.details).join(" ")
          : body.error;
        throw new Error(detailMsg || `Save failed (${res.status})`);
      }

      setEditingId(null);
      setOffline(false);
      await fetchTasks();
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setApiError(err instanceof Error ? err.message : "Failed to save changes");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setApiError(null);
    try {
      const res = await taskRequest(`/${id}`, {
        method: "DELETE",
      });

      if (!res.ok && res.status !== 204) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Delete failed (${res.status})`);
      }

      if (editingId === id) {
        setEditingId(null);
      }
      setOffline(false);
      await fetchTasks();
    } catch (err) {
      if (err instanceof TypeError) {
        setOffline(true);
      } else {
        setApiError(err instanceof Error ? err.message : "Failed to delete task");
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 5 · Express + Mongoose CRUD
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Task Manager
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-500">
            API: {API_BASE}
          </span>
        </header>

        {/* Offline Banner */}
        {offline && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Task API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp5
                </code>{" "}
                and retry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchTasks()}
              className={`shrink-0 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 ${FOCUS_RING}`}
            >
              Retry connection
            </button>
          </div>
        )}

        {/* General API Error */}
        {apiError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {apiError}
          </div>
        )}

        {/* Create Task Form */}
        <section
          aria-labelledby="create-task-heading"
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2
            id="create-task-heading"
            className="text-lg font-semibold text-slate-900"
          >
            New Task
          </h2>

          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="exp5-title"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Title *
                </label>
                <input
                  id="exp5-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Write integration tests for /api/tasks"
                  className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${FOCUS_RING}`}
                />
              </div>

              <div>
                <label
                  htmlFor="exp5-priority"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Priority
                </label>
                <select
                  id="exp5-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 ${FOCUS_RING}`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="exp5-description"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Description
              </label>
              <textarea
                id="exp5-description"
                rows={2}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional details..."
                className={`w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${FOCUS_RING}`}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className={`inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 ${FOCUS_RING}`}
            >
              {creating ? "Adding..." : "Add Task"}
            </button>
          </form>
        </section>

        {/* Search & Filter Controls */}
        <section aria-label="Task filters" className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="exp5-search" className="sr-only">
              Search tasks
            </label>
            <input
              id="exp5-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or description..."
              className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${FOCUS_RING}`}
            />
          </div>

          <div
            role="group"
            aria-label="Filter by completion status"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
          >
            {(["all", "open", "done"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                aria-pressed={filter === mode}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${FOCUS_RING} ${filter === mode
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
                  }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </section>

        {/* Task List */}
        <section aria-labelledby="task-list-heading">
          <h2 id="task-list-heading" className="sr-only">
            Tasks
          </h2>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-800">
                No tasks found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {search.trim() || filter !== "all"
                  ? "Try clearing your search or switching filters."
                  : "Create your first task using the form above."}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {tasks.map((task) => {
                const isEditing = editingId === task._id;

                return (
                  <li
                    key={task._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            maxLength={120}
                            aria-label="Edit task title"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className={`rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm sm:col-span-2 ${FOCUS_RING}`}
                          />
                          <select
                            aria-label="Edit task priority"
                            value={editPriority}
                            onChange={(e) =>
                              setEditPriority(e.target.value as Priority)
                            }
                            className={`rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          maxLength={1000}
                          aria-label="Edit task description"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm ${FOCUS_RING}`}
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={savingId === task._id}
                            onClick={() => void handleSaveEdit(task._id)}
                            className={`rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 ${FOCUS_RING}`}
                          >
                            {savingId === task._id ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className={`rounded-xl border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 ${FOCUS_RING}`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={() => void handleToggleDone(task)}
                            aria-label={`Mark "${task.title}" as ${task.done ? "open" : "done"
                              }`}
                            className={`mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 ${FOCUS_RING}`}
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-base font-semibold ${task.done
                                  ? "text-slate-400 line-through"
                                  : "text-slate-900"
                                  }`}
                              >
                                {task.title}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium capitalize ${PRIORITY_STYLES[task.priority]
                                  }`}
                              >
                                {task.priority}
                              </span>
                            </div>
                            {task.description && (
                              <p
                                className={`mt-1 text-sm ${task.done ? "text-slate-400" : "text-slate-600"
                                  }`}
                              >
                                {task.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(task)}
                            className={`rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(task._id)}
                            className={`rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 ${FOCUS_RING}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
