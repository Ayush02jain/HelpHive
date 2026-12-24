import request from "supertest";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { loadEnv } from "../src/config/env.js";
import { connectDB, disconnectDB } from "../src/config/db.js";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";
import { Errand } from "../src/models/Errand.js";
import { Review } from "../src/models/Review.js";

let mongoServer = null;

export const TEST_ORIGIN = "http://localhost:5173";

export async function setupTestEnv() {
  process.env.NODE_ENV = "test";
  const env = loadEnv();
  let uri = env.mongodbUri;
  if (!uri) {
    mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
  }
  await connectDB(uri);
  await Promise.all([User.init(), Errand.init(), Review.init()]);
  const app = createApp({ env });
  return { app, env };
}

export async function teardownTestEnv() {
  await disconnectDB();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}

export async function resetDb() {
  await Promise.all([
    User.deleteMany({}),
    Errand.deleteMany({}),
    Review.deleteMany({}),
  ]);
}

export function makeAgent(app) {
  return request.agent(app);
}

export async function registerAndLogin(app, { name, email, password = "TestPassword123!", communityId = "campus-demo" }) {
  const agent = makeAgent(app);
  const res = await agent
    .post("/api/v1/auth/register")
    .set("Origin", TEST_ORIGIN)
    .send({ name, email, password, communityId });
  if (res.status !== 201) {
    throw new Error(`Failed to register ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return { agent, user: res.body.data };
}

export async function createAdminAndLogin(app, { name = "Admin E", email = "admin@campus.test", password = "AdminPassword123!", communityId = "campus-demo" } = {}) {
  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name,
    email,
    passwordHash,
    communityId,
    role: "ADMIN",
  });
  const agent = makeAgent(app);
  const res = await agent
    .post("/api/v1/auth/login")
    .set("Origin", TEST_ORIGIN)
    .send({ email, password });
  if (res.status !== 200) {
    throw new Error(`Failed to login admin: ${res.status}`);
  }
  return { agent, user: res.body.data, id: String(admin._id) };
}
