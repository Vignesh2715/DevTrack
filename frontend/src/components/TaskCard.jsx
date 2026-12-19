import api from "../services/api";

function TaskCard({ task, onTaskUpdated, onTaskDeleted }) {
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;

    try {
      const data = await api(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      onTaskUpdated(data.task);
    } catch (error) {
      alert(error.message);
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

      <button onClick={handleDelete}>Delete Task</button>
    </article>
  );
}

export default TaskCard;
