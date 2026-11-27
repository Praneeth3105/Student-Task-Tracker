import { FormEvent, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import Auth from "./Auth";
import type { Task } from "./types";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("access_token")),
  );

  // Logout
  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setTasks([]);
    setError("");
    setIsAuthenticated(false);
  }

  // Load tasks belonging to logged-in user
  async function loadTasks() {
    try {
      setError("");
      const data = await api.list();
      setTasks(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load tasks.";

      if (message.includes("401")) {
        handleLogout();
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }

  // Load tasks whenever authentication changes
  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      void loadTasks();
    } else {
      setTasks([]);
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Add task
  async function addTask(event: FormEvent) {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      setError("");

      await api.create({
        title: title.trim(),
        description: description.trim(),
      });

      setTitle("");
      setDescription("");

      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add task.");
    }
  }

  // Complete / activate task
  async function toggleTask(task: Task) {
    try {
      await api.update(task.id, {
        completed: !task.completed,
      });

      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update task.");
    }
  }

  // Delete task
  async function deleteTask(id: number) {
    if (!window.confirm("Delete this task?")) return;

    try {
      await api.remove(id);
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete task.");
    }
  }

  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) =>
        filter === "all"
          ? true
          : filter === "active"
            ? !task.completed
            : task.completed,
      ),
    [tasks, filter],
  );

  const completedCount = tasks.filter((task) => task.completed).length;

  // Show login / registration page
  if (!isAuthenticated) {
    return (
      <Auth
        onLogin={() => {
          setIsAuthenticated(true);
        }}
      />
    );
  }

  // Main dashboard
  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">✓</span> TaskFlow
        </a>

        <div className="tech-label">
          <span>React · Django · PostgreSQL</span>
          <button className="filter" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="hero">
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>

        <h1>
          Make progress,
          <br />
          <span>one task at a time.</span>
        </h1>

        <p className="subtitle">
          A simple space to plan your work, track your progress, and get things
          done.
        </p>
      </section>

      <section className="stats">
        <div className="stat-card">
          <span>Total tasks</span>
          <strong>{tasks.length}</strong>
        </div>

        <div className="stat-card">
          <span>Completed</span>
          <strong>{completedCount}</strong>
        </div>

        <div className="stat-card">
          <span>In progress</span>
          <strong>{tasks.length - completedCount}</strong>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">STAY ORGANIZED</p>
            <h2>Add a task</h2>
          </div>

          <span className="plus-icon">＋</span>
        </div>

        <form onSubmit={addTask} className="task-form">
          <label>
            Task title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Prepare project presentation"
              maxLength={160}
              required
            />
          </label>

          <label>
            Description <span className="optional">(optional)</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a few details..."
              rows={3}
            />
          </label>

          <button className="primary-button" type="submit">
            Add task <span>→</span>
          </button>
        </form>
      </section>

      <section className="task-section">
        <div className="section-heading task-heading">
          <div>
            <p className="eyebrow">YOUR WORK</p>
            <h2>
              Task list <span className="count">{tasks.length}</span>
            </h2>
          </div>

          <div className="filters">
            {(["all", "active", "done"] as const).map((item) => (
              <button
                key={item}
                className={filter === item ? "filter active-filter" : "filter"}
                onClick={() => setFilter(item)}
              >
                {item === "all" ? "All" : item === "active" ? "Active" : "Done"}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty">Loading your tasks…</div>
        ) : visibleTasks.length === 0 ? (
          <div className="empty">
            <span>✦</span>
            <strong>Nothing here yet</strong>
            <p>Add a task above and it will appear here.</p>
          </div>
        ) : (
          <div className="task-list">
            {visibleTasks.map((task) => (
              <article
                className={task.completed ? "task completed" : "task"}
                key={task.id}
              >
                <button
                  className="check"
                  aria-label={task.completed ? "Mark active" : "Mark complete"}
                  onClick={() => void toggleTask(task)}
                >
                  {task.completed ? "✓" : ""}
                </button>

                <div className="task-copy">
                  <h3>{task.title}</h3>

                  {task.description && <p>{task.description}</p>}

                  <small>{new Date(task.created_at).toLocaleString()}</small>
                </div>

                <button
                  className="delete-button"
                  onClick={() => void deleteTask(task.id)}
                  aria-label="Delete task"
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer>
        Built with care · React + Django REST Framework + PostgreSQL
      </footer>
    </main>
  );
}
