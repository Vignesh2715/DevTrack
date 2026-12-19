const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../middleware/asyncHandler");

// Create a new task
const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, status, dueDate } = req.body;

  if (!title) {
    throw new ApiError(400, "Task title is required");
  }

  if (dueDate && Number.isNaN(Date.parse(dueDate))) {
    throw new ApiError(400, "Invalid due date");
  }

  const task = await Task.create({
    title,
    description,
    priority,
    status,
    dueDate: dueDate || null,
    user: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    task,
  });
});

// Get all tasks with search and filters
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search } = req.query;

  const filter = {
    user: req.user.id,
  };

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.title = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: tasks.length,
    tasks,
  });
});

// Get one task
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json({
    success: true,
    task,
  });
});

// Update a task
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const allowedFields = [
    "title",
    "description",
    "priority",
    "status",
    "dueDate",
  ];

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      if (
        field === "dueDate" &&
        req.body[field] !== null &&
        Number.isNaN(Date.parse(req.body[field]))
      ) {
        throw new ApiError(400, "Invalid due date");
      }

      task[field] = req.body[field];
    }
  }

  await task.save();

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    task,
  });
});

// Delete a task
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
});

// Get dashboard statistics
const getTaskStats = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [total, todo, inProgress, completed, highPriority] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, status: "todo" }),
    Task.countDocuments({ user: userId, status: "in-progress" }),
    Task.countDocuments({ user: userId, status: "completed" }),
    Task.countDocuments({ user: userId, priority: "high" }),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      total,
      todo,
      inProgress,
      completed,
      highPriority,
    },
  });
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStats,
};
