import http from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { io as ioClient } from "../../client/node_modules/socket.io-client/build/esm/index.js";
import { loadEnv } from "../src/config/env.js";
import { createApp } from "../src/app.js";
import { initSocketServer } from "../src/sockets/index.js";
import {
  registerAndLogin,
  resetDb,
  setupTestEnv,
  teardownTestEnv,
  TEST_ORIGIN,
} from "./setup.js";

let app;
let env;

beforeAll(async () => {
  ({ app, env } = await setupTestEnv());
});

afterAll(async () => {
  await teardownTestEnv();
});

beforeEach(async () => {
  await resetDb();
});

describe("Production SPA, Limits & Socket.IO (T24–T26, T29)", () => {
  it("T26: production mode serves SPA HTML for /activity and JSON 404 for unknown /api/v1 routes", async () => {
    const prodApp = createApp({ env: { ...env, isProd: true } });

    const spaRes = await request(prodApp).get("/activity");
    expect(spaRes.status).toBe(200);
    expect(spaRes.headers["content-type"]).toMatch(/text\/html/);
    expect(spaRes.text).toContain("HelpHive");

    const api404 = await request(prodApp).get("/api/v1/nonexistent-endpoint");
    expect(api404.status).toBe(404);
    expect(api404.headers["content-type"]).toMatch(/application\/json/);
    expect(api404.body.error.code).toBe("NOT_FOUND");
  });

  it("T29: rejects >100KB JSON body with 413 PAYLOAD_TOO_LARGE and rate-limits auth with 429", async () => {
    const hugeString = "a".repeat(110 * 1024);
    const largeRes = await request(app)
      .post("/api/v1/auth/login")
      .set("Origin", TEST_ORIGIN)
      .send({ email: "a@test.com", password: hugeString });

    expect(largeRes.status).toBe(413);
    expect(largeRes.body.error.code).toBe("PAYLOAD_TOO_LARGE");

    let rateLimited = null;
    for (let i = 0; i < 22; i += 1) {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .set("Origin", TEST_ORIGIN)
        .set("x-test-rate-limit", "1")
        .send({ email: "nobody@test.com", password: "WrongPassword123!" });
      if (res.status === 429) {
        rateLimited = res;
        break;
      }
    }
    expect(rateLimited).not.toBeNull();
    expect(rateLimited.status).toBe(429);
    expect(rateLimited.body.error.code).toBe("RATE_LIMITED");
  });

  it("T24 & T25: Socket.IO rejects unauthenticated/bad-origin connections and emits live invalidations on errand mutations", async () => {
    const testEnv = { ...env, clientOrigin: TEST_ORIGIN };
    const realApp = createApp({ env: testEnv });
    const httpServer = http.createServer(realApp);
    const socketPublisher = initSocketServer(httpServer, testEnv);
    realApp.locals.socketPublisher = socketPublisher;

    await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
    const { port } = httpServer.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      // T25a: unauthenticated socket rejected
      const unauthErr = await new Promise((resolve) => {
        const s = ioClient(baseUrl, {
          path: "/socket.io",
          transports: ["websocket"],
          extraHeaders: { Origin: TEST_ORIGIN },
          reconnection: false,
        });
        s.on("connect_error", (err) => {
          s.close();
          resolve(err);
        });
        s.on("connect", () => {
          s.close();
          resolve(null);
        });
      });
      expect(unauthErr).not.toBeNull();

      // Register Alice and Bob and extract their session cookies
      const aliceReg = await request(realApp)
        .post("/api/v1/auth/register")
        .set("Origin", TEST_ORIGIN)
        .send({
          name: "Alice",
          email: "alice-sock@test.com",
          password: "ValidPassword123!",
          communityId: "campus-demo",
        });
      const aliceCookie = aliceReg.headers["set-cookie"][0].split(";")[0];

      const bobReg = await request(realApp)
        .post("/api/v1/auth/register")
        .set("Origin", TEST_ORIGIN)
        .send({
          name: "Bob",
          email: "bob-sock@test.com",
          password: "ValidPassword123!",
          communityId: "campus-demo",
        });
      const bobCookie = bobReg.headers["set-cookie"][0].split(";")[0];

      // T25b: wrong Origin rejected even with valid cookie
      const badOriginErr = await new Promise((resolve) => {
        const s = ioClient(baseUrl, {
          path: "/socket.io",
          transports: ["websocket"],
          extraHeaders: {
            Origin: "https://evil.example",
            Cookie: aliceCookie,
          },
          reconnection: false,
        });
        s.on("connect_error", (err) => {
          s.close();
          resolve(err);
        });
        s.on("connect", () => {
          s.close();
          resolve(null);
        });
      });
      expect(badOriginErr).not.toBeNull();

      // T24: connect Alice & Bob sockets
      const connectSocket = (cookieStr) =>
        new Promise((resolve, reject) => {
          const s = ioClient(baseUrl, {
            path: "/socket.io",
            transports: ["websocket"],
            extraHeaders: {
              Origin: TEST_ORIGIN,
              Cookie: cookieStr,
            },
            reconnection: false,
          });
          s.on("connect", () => resolve(s));
          s.on("connect_error", reject);
        });

      const [aliceSocket, bobSocket] = await Promise.all([
        connectSocket(aliceCookie),
        connectSocket(bobCookie),
      ]);

      try {
        // When Alice creates an errand, Bob receives board:invalidate
        const boardInvalidated = new Promise((resolve) => {
          bobSocket.once("board:invalidate", () => resolve(true));
        });

        const created = await request(realApp)
          .post("/api/v1/errands")
          .set("Origin", TEST_ORIGIN)
          .set("Cookie", aliceCookie)
          .send({
            title: "Borrow a charger for 1 hour",
            description: "Need a USB-C laptop charger near the library.",
            category: "BORROW",
            areaLabel: "Main Library",
          });
        expect(created.status).toBe(201);
        const errandId = created.body.data.id;

        expect(await boardInvalidated).toBe(true);

        // When Bob accepts the errand, Alice receives errand:updated
        const aliceUpdated = new Promise((resolve) => {
          aliceSocket.once("errand:updated", (payload) => resolve(payload));
        });

        const accepted = await request(realApp)
          .post(`/api/v1/errands/${errandId}/accept`)
          .set("Origin", TEST_ORIGIN)
          .set("Cookie", bobCookie)
          .send({});
        expect(accepted.status).toBe(200);

        const eventPayload = await aliceUpdated;
        expect(eventPayload.errandId).toBe(errandId);
        expect(typeof eventPayload.updatedAt).toBe("string");
      } finally {
        aliceSocket.close();
        bobSocket.close();
      }
    } finally {
      socketPublisher.io.close();
      await new Promise((resolve) => httpServer.close(resolve));
    }
  });
});
