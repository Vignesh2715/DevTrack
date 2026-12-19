const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../app");
const User = require("../models/User");

describe("Authentication API", () => {
  let agent;

  beforeEach(() => {
    // Keeps cookies between requests in the same test
    agent = request.agent(app);
  });

  // Test 1: User registration
  test("should register a new user", async () => {
    const response = await agent.post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "Password@123",
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe("test@example.com");
    expect(response.headers["set-cookie"]).toBeDefined();

    // Verify password is not stored as plain text
    const user = await User.findOne({ email: "test@example.com" }).select(
      "+passwordHash",
    );

    expect(user).not.toBeNull();
    expect(user.passwordHash).not.toBe("Password@123");
  });

  // Test 2: User login
  test("should log in an existing user", async () => {
    const passwordHash = await bcrypt.hash("Password@123", 12);

    await User.create({
      name: "Test User",
      email: "test@example.com",
      passwordHash,
    });

    const response = await agent.post("/api/auth/login").send({
      email: "test@example.com",
      password: "Password@123",
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Login successful");
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  // Test 3: Unauthorized access
  test("should reject access without authentication", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // Test 4: Logout
  test("should log out an authenticated user", async () => {
    await agent.post("/api/auth/register").send({
      name: "Test User",
      email: "logout@example.com",
      password: "Password@123",
    });

    const logoutResponse = await agent.post("/api/auth/logout");

    expect(logoutResponse.statusCode).toBe(200);
    expect(logoutResponse.body.message).toBe("Logout successful");

    const meResponse = await agent.get("/api/auth/me");

    expect(meResponse.statusCode).toBe(401);
  });
});
