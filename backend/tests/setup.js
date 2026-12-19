jest.setTimeout(120000);
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

// Test environment variables
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "devtrack-test-secret-key-for-automated-tests";
process.env.JWT_EXPIRES_IN = "1h";

let mongoServer;

// Connect to temporary MongoDB before tests
beforeAll(async () => {
  // tests/setup.js
  mongoServer = await MongoMemoryServer.create({
    binary: { version: "7.0.14" },
  });

  await mongoose.connect(mongoServer.getUri());
});

// Clear database after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;

  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

// Disconnect after all tests
afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});
