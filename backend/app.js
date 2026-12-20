const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middleware/errorHandler");
const ApiError = require("./utils/ApiError");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Security middleware
app.use(helmet());

// Allow requests from our React frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// Log HTTP requests during development (must be registered before routes)
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Parse incoming JSON requests
app.use(express.json());
app.use(cookieParser());

// Authentication routes
app.use("/api/auth", authRoutes);

// Task routes
app.use("/api/tasks", taskRoutes);

// Health-check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DevTrack API is running",
  });
});

// Handle unknown routes
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});

// Centralized error handler (must be last)
app.use(errorHandler);

module.exports = app;
