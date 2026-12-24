import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import {
  makeAgent,
  registerAndLogin,
  resetDb,
  setupTestEnv,
  teardownTestEnv,
  TEST_ORIGIN,
} from "./setup.js";

let app;

beforeAll(async () => {
  ({ app } = await setupTestEnv());
});

afterAll(async () => {
  await teardownTestEnv();
});

beforeEach(async () => {
  await resetDb();
});

describe("Auth & Security (T01–T05)", () => {
  it("T01: registers a valid user with HttpOnly cookie, MEMBER role, and no passwordHash", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .set("Origin", TEST_ORIGIN)
      .send({
        name: "Alice Member",
        email: "alice@example.test",
        password: "ValidPassword123!",
        communityId: "campus-demo",
      });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: "Alice Member",
      email: "alice@example.test",
      communityId: "campus-demo",
      role: "MEMBER",
    });
    expect(res.body.data.passwordHash).toBeUndefined();
    const cookies = res.headers["set-cookie"] || [];
    expect(cookies.some((c) => c.startsWith("helphive_session=") && c.includes("HttpOnly"))).toBe(true);
  });

  it("T02: rejects duplicate email (409), invalid form (400), and role injection (400)", async () => {
    await registerAndLogin(app, {
      name: "Alice",
      email: "alice@example.test",
    });

    const dup = await request(app)
      .post("/api/v1/auth/register")
      .set("Origin", TEST_ORIGIN)
      .send({
        name: "Alice 2",
        email: "ALICE@example.test",
        password: "ValidPassword123!",
        communityId: "campus-demo",
      });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe("EMAIL_EXISTS");

    const invalid = await request(app)
      .post("/api/v1/auth/register")
      .set("Origin", TEST_ORIGIN)
      .send({
        name: "A",
        email: "not-an-email",
        password: "short",
        communityId: "invalid-comm",
      });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe("VALIDATION_ERROR");

    const roleInject = await request(app)
      .post("/api/v1/auth/register")
      .set("Origin", TEST_ORIGIN)
      .send({
        name: "Hacker",
        email: "hacker@example.test",
        password: "ValidPassword123!",
        communityId: "campus-demo",
        role: "ADMIN",
      });
    expect(roleInject.status).toBe(400);
    expect(roleInject.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("T03: rejects wrong credentials (401) and unauthenticated board access (401)", async () => {
    await registerAndLogin(app, {
      name: "Alice",
      email: "alice@example.test",
    });

    const badLogin = await request(app)
      .post("/api/v1/auth/login")
      .set("Origin", TEST_ORIGIN)
      .send({
        email: "alice@example.test",
        password: "WrongPassword123!",
      });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error.code).toBe("INVALID_CREDENTIALS");

    const unauthBoard = await request(app).get("/api/v1/errands");
    expect(unauthBoard.status).toBe(401);
    expect(unauthBoard.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("T04: session works on /auth/me then returns 401 after logout", async () => {
    const { agent } = await registerAndLogin(app, {
      name: "Alice",
      email: "alice@example.test",
    });

    const meBefore = await agent.get("/api/v1/auth/me");
    expect(meBefore.status).toBe(200);
    expect(meBefore.body.data.email).toBe("alice@example.test");

    const logoutRes = await agent
      .post("/api/v1/auth/logout")
      .set("Origin", TEST_ORIGIN);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.data.loggedOut).toBe(true);

    const meAfter = await agent.get("/api/v1/auth/me");
    expect(meAfter.status).toBe(401);
  });

  it("T05: rejects mutations with missing or wrong Origin (403 INVALID_ORIGIN)", async () => {
    const { agent } = await registerAndLogin(app, {
      name: "Alice",
      email: "alice@example.test",
    });

    const missingOrigin = await agent.post("/api/v1/errands").send({
      title: "Borrow a pen",
      description: "Need a blue pen for 10 minutes",
      category: "BORROW",
      areaLabel: "Library",
    });
    expect(missingOrigin.status).toBe(403);
    expect(missingOrigin.body.error.code).toBe("INVALID_ORIGIN");

    const wrongOrigin = await agent
      .post("/api/v1/errands")
      .set("Origin", "https://evil.example")
      .send({
        title: "Borrow a pen",
        description: "Need a blue pen for 10 minutes",
        category: "BORROW",
        areaLabel: "Library",
      });
    expect(wrongOrigin.status).toBe(403);
    expect(wrongOrigin.body.error.code).toBe("INVALID_ORIGIN");
  });

  it("returns JSON 404 for unknown API routes", async () => {
    const res = await makeAgent(app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });
});
