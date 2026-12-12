"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Task } from "@/lib/db";

type Filter = "all" | "active" | "completed";

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  async function fetchTasks() {
    try {
      setError(null);
      const res = await fetch("/api/tasks", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load tasks.");
      }
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleAddTask(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmed,
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create task.");
      }
      setTasks((prev) => [data.task, ...prev]);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(task: Task) {
    setSavingId(task.id);
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update task.");
      }
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? data.task : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task.");
    } finally {
      setSavingId(null);
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setError(null);
  }

  async function handleSaveEdit(e: FormEvent, id: string) {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setError("Task title cannot be empty.");
      return;
    }

    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmed,
          description: editDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update task.");
      }
      setTasks((prev) =>
        prev.map((item) => (item.id === id ? data.task : item))
      );
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: string) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete task.");
      }
      setTasks((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task.");
    } finally {
      setSavingId(null);
    }
  }

  const remaining = tasks.filter((t) => !t.completed).length;
  const visibleTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  function formatDate(iso: string) {
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return "";
    }
  }

  return (
    <>
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span>VibeTask</span>
          </div>
          <span className="db-badge">Neon Postgres</span>
        </div>
      </header>

      <main className="page-container">
        <h1 className="page-title">Tasks</h1>
        <p className="page-subtitle">
          Backed by Neon Postgres via Next.js API routes.
        </p>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <section className="card form-card" aria-label="Create task">
          <form onSubmit={handleAddTask} className="task-form">
            <div className="form-group">
              <label htmlFor="taskTitle" className="field-label">
                Task Title
              </label>
              <input
                id="taskTitle"
                type="text"
                className="form-input"
                placeholder="e.g., Send client invoice"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="taskDescription" className="field-label">
                Description (optional)
              </label>
              <textarea
                id="taskDescription"
                className="form-input form-textarea"
                placeholder="Add notes or details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Adding..." : "Add Task"}
              </button>
            </div>
          </form>
        </section>

        <section className="toolbar" aria-label="Task filters">
          <div className="filter-tabs" role="tablist">
            {(["all", "active", "completed"] as Filter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filter === tab}
                className={`filter-btn${filter === tab ? " active" : ""}`}
                onClick={() => setFilter(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <span className="remaining-count">
            {remaining} {remaining === 1 ? "task" : "tasks"} remaining
          </span>
        </section>

        {loading ? (
          <div className="empty-state">Loading tasks from Neon Postgres...</div>
        ) : visibleTasks.length === 0 ? (
          <div className="empty-state">
            No tasks yet. Add your first task above to save it to Neon Postgres.
          </div>
        ) : (
          <ul className="task-list">
            {visibleTasks.map((task) => (
              <li
                key={task.id}
                className={`task-item${task.completed ? " is-completed" : ""}`}
              >
                {editingId === task.id ? (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, task.id)}
                    className="edit-form"
                  >
                    <label className="field-label">
                      Title
                      <input
                        type="text"
                        className="form-input"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                      />
                    </label>
                    <label className="field-label">
                      Description
                      <textarea
                        className="form-input form-textarea"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                    </label>
                    <div className="edit-actions">
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={savingId === task.id}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="task-row">
                    <div className="task-main">
                      <input
                        type="checkbox"
                        className="task-checkbox"
                        checked={task.completed}
                        disabled={savingId === task.id}
                        aria-label={`Mark "${task.title}" as completed`}
                        onChange={() => handleToggle(task)}
                      />
                      <div className="task-content">
                        <p className="task-title">{task.title}</p>
                        {task.description && (
                          <p className="task-desc">{task.description}</p>
                        )}
                        <p className="task-meta">
                          Created {formatDate(task.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="task-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={savingId === task.id}
                        onClick={() => startEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={savingId === task.id}
                        onClick={() => handleDelete(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
