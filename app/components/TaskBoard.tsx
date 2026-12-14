"use client";

import { useState, type FormEvent } from "react";
import { addTask, toggleTask, deleteTask } from "../todo/actions";

export interface SerializedTask {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export function TaskBoard({
  initialTasks,
}: {
  initialTasks: SerializedTask[];
}) {
  const [items, setItems] = useState<SerializedTask[]>(initialTasks);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    try {
      const created = await addTask(trimmed);

      setItems((prev) => [created, ...prev]);
      setTitle("");
    } catch {
      setError("Impossible d'ajouter la tâche.");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(task: SerializedTask) {
    setError(null);

    try {
      const updated = await toggleTask(task.id, !task.completed);

      setItems((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      setError("Impossible de mettre à jour la tâche.");
    }
  }

  async function handleDelete(id: number) {
    setError(null);

    try {
      await deleteTask(id);

      setItems((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError("Impossible de supprimer la tâche.");
    }
  }

  return (
    <section className="card">
      {error && <div className="error-banner">{error}</div>}

      <form className="form" onSubmit={handleAdd}>
        <input
          className="input"
          type="text"
          placeholder="Ajouter une tâche (persistée dans PostgreSQL)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          maxLength={200}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Ajout..." : "Ajouter"}
        </button>
      </form>

      {items.length === 0 ? (
        <p className="empty">
          Aucune tâche pour l&apos;instant. Ajoutez-en une pour tester la
          persistance PostgreSQL + Drizzle ORM !
        </p>
      ) : (
        <ul className="task-list">
          {items.map((task) => (
            <li key={task.id} className="task-item">
              <label className="task-left">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task)}
                />
                <span className={`task-title ${task.completed ? "done" : ""}`}>
                  {task.title}
                </span>
              </label>
              <button
                className="btn btn-danger"
                type="button"
                onClick={() => handleDelete(task.id)}
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
