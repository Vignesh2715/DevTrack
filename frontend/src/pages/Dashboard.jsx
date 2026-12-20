import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import TaskForm from "../components/TaskForm";
import TaskCard from "../components/TaskCard";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
    highPriority: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  // Fetch tasks and dashboard statistics

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (search.trim()) {
          params.append("search", search.trim());
        }

        if (statusFilter) {
          params.append("status", statusFilter);
        }

        if (priorityFilter) {
          params.append("priority", priorityFilter);
        }

        const queryString = params.toString();

        const [taskData, statsData] = await Promise.all([
          api(`/tasks${queryString ? `?${queryString}` : ""}`),
          api("/tasks/stats"),
        ]);

        setTasks(taskData.tasks);
        setStats(statsData.stats);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [search, statusFilter, priorityFilter]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle task creation
  const handleTaskCreated = (newTask) => {
    const updatedTasks = [newTask, ...tasks];

    setTasks(updatedTasks);
    recalculateStats(updatedTasks);
  };

  // Recalculate dashboard statistics
  const recalculateStats = (taskList) => {
    setStats({
      total: taskList.length,
      todo: taskList.filter((task) => task.status === "todo").length,
      inProgress: taskList.filter((task) => task.status === "in-progress")
        .length,
      completed: taskList.filter((task) => task.status === "completed").length,
      highPriority: taskList.filter((task) => task.priority === "high").length,
    });
  };

  // Handle task updates
  const handleTaskUpdated = (updatedTask) => {
    const updatedTasks = tasks.map((task) =>
      task._id === updatedTask._id ? updatedTask : task,
    );

    setTasks(updatedTasks);
    recalculateStats(updatedTasks);
  };

  // Handle task deletion
  const handleTaskDeleted = (deletedTaskId) => {
    const updatedTasks = tasks.filter((task) => task._id !== deletedTaskId);

    setTasks(updatedTasks);
    recalculateStats(updatedTasks);
  };

  return (
    <div>
      <header>
        <h1>DevTrack</h1>
        <p>Welcome, {user?.name}!</p>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <main>
        <h2>Dashboard</h2>
        <p>Manage and track your development tasks.</p>

        <TaskForm onTaskCreated={handleTaskCreated} />

        <section>
          <h3>Task Overview</h3>
          <p>Total Tasks: {stats.total}</p>
          <p>To Do: {stats.todo}</p>
          <p>In Progress: {stats.inProgress}</p>
          <p>Completed: {stats.completed}</p>
          <p>High Priority: {stats.highPriority}</p>
        </section>

        <section>
          <h3>Your Tasks</h3>

          <div>
            <label>Search Tasks</label>
            <input
              type="text"
              placeholder="Search by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label>Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label>Filter by Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {loading && <p>Loading tasks...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && tasks.length === 0 && (
            <p>No tasks yet. Create your first task soon!</p>
          )}

          {!loading &&
            tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onTaskUpdated={handleTaskUpdated}
                onTaskDeleted={handleTaskDeleted}
              />
            ))}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
