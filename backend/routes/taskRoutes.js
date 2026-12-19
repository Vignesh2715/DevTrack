const express = require("express");
const { body, param, query } = require("express-validator");

const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStats,
} = require("../controllers/taskController");

const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

// All task routes require authentication
router.use(protect);

// Get dashboard statistics
router.get("/stats", getTaskStats);

// Get all tasks with optional filters
router.get(
  "/",
  [
    query("status")
      .optional()
      .isIn(["todo", "in-progress", "completed"])
      .withMessage("Invalid task status"),

    query("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Invalid task priority"),

    query("search")
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage("Search cannot exceed 100 characters"),
  ],
  validate,
  getTasks,
);

// Create a task
router.post(
  "/",
  [
    body("title")
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage("Title must be between 3 and 100 characters"),

    body("description")
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage("Description cannot exceed 1000 characters"),

    body("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Invalid task priority"),

    body("status")
      .optional()
      .isIn(["todo", "in-progress", "completed"])
      .withMessage("Invalid task status"),

    body("dueDate")
      .optional({ values: "null" })
      .isISO8601()
      .withMessage("Due date must be a valid ISO 8601 date"),
  ],
  validate,
  createTask,
);

// Get one task
router.get(
  "/:id",
  param("id").isMongoId().withMessage("Invalid task ID"),
  validate,
  getTask,
);

// Update a task
router.put(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid task ID"),

    body("title")
      .optional()
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage("Title must be between 3 and 100 characters"),

    body("description")
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage("Description cannot exceed 1000 characters"),

    body("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Invalid task priority"),

    body("status")
      .optional()
      .isIn(["todo", "in-progress", "completed"])
      .withMessage("Invalid task status"),

    body("dueDate")
      .optional({ values: "null" })
      .isISO8601()
      .withMessage("Due date must be a valid ISO 8601 date"),
  ],
  validate,
  updateTask,
);

// Delete a task
router.delete(
  "/:id",
  param("id").isMongoId().withMessage("Invalid task ID"),
  validate,
  deleteTask,
);

module.exports = router;
