const request = require("supertest");
const app = require("../app");

const User = require("../models/User");
const Task = require("../models/Task");

describe("Task Management API", () => {
  let agent;
  let taskId;

  // Create a logged-in user before each test
  beforeEach(async () => {
    agent = request.agent(app);

    await agent.post("/api/auth/register").send({
      name: "Test User",
      email: "tasks@example.com",
      password: "Password@123",
    });
  });

  // Test 1: Create a task
  test("should create a new task", async () => {
    const response = await agent.post("/api/tasks").send({
      title: "Complete backend",
      description: "Finish DevTrack backend",
      priority: "high",
      status: "todo",
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.task.title).toBe("Complete backend");
    expect(response.body.task.priority).toBe("high");
  });

  // Test 2: Get all tasks
  test("should retrieve all tasks belonging to the user", async () => {
    await Task.create({
      title: "Test task",
      user: (await User.findOne({ email: "tasks@example.com" }))._id,
    });

    const response = await agent.get("/api/tasks");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.tasks[0].title).toBe("Test task");
  });

  // Test 3: Get task by ID
  test("should retrieve a task by its ID", async () => {
    const user = await User.findOne({ email: "tasks@example.com" });

    const task = await Task.create({
      title: "Find this task",
      user: user._id,
    });

    const response = await agent.get(`/api/tasks/${task._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.task.title).toBe("Find this task");
  });

  // Test 4: Update task
  test("should update a task", async () => {
    const user = await User.findOne({ email: "tasks@example.com" });

    const task = await Task.create({
      title: "Update this task",
      user: user._id,
    });

    const response = await agent
      .put(`/api/tasks/${task._id}`)
      .send({ status: "in-progress" });

    expect(response.statusCode).toBe(200);
    expect(response.body.task.status).toBe("in-progress");
  });

  // Test 5: Delete task
  test("should delete a task", async () => {
    const user = await User.findOne({ email: "tasks@example.com" });

    const task = await Task.create({
      title: "Delete this task",
      user: user._id,
    });

    const response = await agent.delete(`/api/tasks/${task._id}`);

    expect(response.statusCode).toBe(200);
    expect(await Task.findById(task._id)).toBeNull();
  });

  // Test 6: Filter tasks by status
  test("should filter tasks by status", async () => {
    const user = await User.findOne({ email: "tasks@example.com" });

    await Task.create([
      { title: "Todo task", status: "todo", user: user._id },
      { title: "Completed task", status: "completed", user: user._id },
    ]);

    const response = await agent.get("/api/tasks?status=todo");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.tasks[0].status).toBe("todo");
  });

  // Test 7: Search tasks by title
  test("should search tasks by title", async () => {
    const user = await User.findOne({ email: "tasks@example.com" });

    await Task.create([
      { title: "Prepare internship submission", user: user._id },
      { title: "Study Java", user: user._id },
    ]);

    const response = await agent.get("/api/tasks?search=internship");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.tasks[0].title).toContain("internship");
  });

  // Test 8: Dashboard statistics
  test("should return task dashboard statistics", async () => {
    const user = await User.findOne({ email: "tasks@example.com" });

    await Task.create([
      { title: "Task one", status: "todo", priority: "high", user: user._id },
      {
        title: "Task two",
        status: "in-progress",
        priority: "medium",
        user: user._id,
      },
      {
        title: "Task three",
        status: "completed",
        priority: "low",
        user: user._id,
      },
    ]);

    const response = await agent.get("/api/tasks/stats");

    expect(response.statusCode).toBe(200);
    expect(response.body.stats).toEqual({
      total: 3,
      todo: 1,
      inProgress: 1,
      completed: 1,
      highPriority: 1,
    });
  });

  // Test 9: Prevent access without authentication
  test("should reject unauthenticated task requests", async () => {
    const response = await request(app).get("/api/tasks");

    expect(response.statusCode).toBe(401);
  });
});
