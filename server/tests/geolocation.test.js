import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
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

describe("Geolocation Nearby Search (T18–T19)", () => {
  it("T18 & T19: returns only located same-community OPEN errands within radius ordered nearest-first, and normal board works without location", async () => {
    const { agent: alice } = await registerAndLogin(app, {
      name: "Alice",
      email: "a@test.com",
      communityId: "campus-demo",
    });
    const { agent: divya } = await registerAndLogin(app, {
      name: "Divya",
      email: "d@test.com",
      communityId: "residency-demo",
    });

    // Near (~0 km)
    await alice
      .post("/api/v1/errands")
      .set("Origin", TEST_ORIGIN)
      .send({
        title: "Near library errand",
        description: "Right at the demo campus center.",
        category: "CAMPUS",
        areaLabel: "Library",
        location: { lat: 31.25, lng: 75.70 },
      });

    // Medium (~1.4 km away)
    await alice
      .post("/api/v1/errands")
      .set("Origin", TEST_ORIGIN)
      .send({
        title: "North gate errand",
        description: "About 1.4 km from campus center.",
        category: "TRANSPORT",
        areaLabel: "North Gate",
        location: { lat: 31.26, lng: 75.71 },
      });

    // Far (~15 km away)
    await alice
      .post("/api/v1/errands")
      .set("Origin", TEST_ORIGIN)
      .send({
        title: "Far away errand",
        description: "Outside the 5 km radius.",
        category: "OTHER",
        areaLabel: "Far Spot",
        location: { lat: 31.38, lng: 75.75 },
      });

    // Unlocated errand
    await alice
      .post("/api/v1/errands")
      .set("Origin", TEST_ORIGIN)
      .send({
        title: "Unlocated errand",
        description: "No coordinates attached to this errand.",
        category: "BORROW",
        areaLabel: "Hostel 1",
      });

    // Cross-community near errand (must be excluded)
    await divya
      .post("/api/v1/errands")
      .set("Origin", TEST_ORIGIN)
      .send({
        title: "Residency near errand",
        description: "Same coordinates but different community.",
        category: "CAMPUS",
        areaLabel: "Residency Gate",
        location: { lat: 31.25, lng: 75.70 },
      });

    const nearby = await alice
      .post("/api/v1/errands/search")
      .set("Origin", TEST_ORIGIN)
      .send({
        location: { lat: 31.25, lng: 75.70 },
        radiusKm: 3,
      });

    expect(nearby.status).toBe(200);
    expect(nearby.body.data).toHaveLength(2);
    expect(nearby.body.data[0].title).toBe("Near library errand");
    expect(nearby.body.data[1].title).toBe("North gate errand");
    expect(nearby.body.data[0].distanceKm).toBe(0);
    expect(nearby.body.data[1].distanceKm).toBeGreaterThan(0);
    expect(nearby.body.data[0].location).toBeUndefined();

    // T19: normal board still returns all 4 campus-demo errands
    const board = await alice.get("/api/v1/errands");
    expect(board.status).toBe(200);
    expect(board.body.data).toHaveLength(4);
  });
});
