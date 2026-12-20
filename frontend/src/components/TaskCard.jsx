import { useState } from "react";
import api from "../services/api";

function TaskCard({ task, onTaskUpdated, onTaskDeleted }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(
    task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;

    try {
      const data = await api(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });

      onTaskUpdated(data.task);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = () => {
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
    setDueDate(
      task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
    );
    setError("");
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const data = await api(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          description,
          priority,
          dueDate: dueDate || null,
        }),
      });

      onTaskUpdated(data.task);
      setIsEditing(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    try {
      await api(`/tasks/${task._id}`, {
        method: "DELETE",
      });

      onTaskDeleted(task._id);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <article>
      {isEditing ? (
        <form onSubmit={handleSave}>
          <h3>Edit Task</h3>

          <div>
            <label>Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              minLength={3}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
            />
          </div>

          <div>
            <label>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {error && <p style={{ color: "red" }}>{error}</p>}

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => setIsEditing(false)}
            disabled={saving}
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <h3>{task.title}</h3>

          <p>{task.description || "No description provided"}</p>

          <p>
            <strong>Status:</strong> {task.status}
          </p>

          <select value={task.status} onChange={handleStatusChange}>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <p>
            <strong>Priority:</strong> {task.priority}
          </p>

          <p>
            <strong>Due Date:</strong>{" "}
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString()
              : "No due date"}
          </p>

          <button onClick={handleEdit}>Edit Task</button>
          <button onClick={handleDelete}>Delete Task</button>
        </>
      )}
    </article>
  );
}

export default TaskCard;
