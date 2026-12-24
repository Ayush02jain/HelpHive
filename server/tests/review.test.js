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

describe("Reviews & Profile Aggregation (T16–T17)", () => {
  it("T16 & T17: blocks review before completion, allows one review after completion, rejects duplicate, and updates profile stats", async () => {
    const { agent: alice } = await registerAndLogin(app, { name: "Alice", email: "a@test.com" });
    const { agent: bob, user: bobUser } = await registerAndLogin(app, { name: "Bob", email: "b@test.com" });

    // Initial profile has null averageRating
    const initialProfile = await alice.get(`/api/v1/users/${bobUser.id}`);
    expect(initialProfile.status).toBe(200);
    expect(initialProfile.body.data.averageRating).toBeNull();
    expect(initialProfile.body.data.reviewCount).toBe(0);
    expect(initialProfile.body.data.completedHelpCount).toBe(0);

    const created = await alice
      .post("/api/v1/errands")
      .set("Origin", TEST_ORIGIN)
      .send({
        title: "Carry books to library",
        description: "Need help carrying a small box of books to the 2nd floor.",
        category: "CAMPUS",
        areaLabel: "Library Lobby",
      });
    const id = created.body.data.id;

    await bob.post(`/api/v1/errands/${id}/accept`).set("Origin", TEST_ORIGIN);

    // Review before completion -> 409
    const earlyReview = await alice
      .post(`/api/v1/errands/${id}/review`)
      .set("Origin", TEST_ORIGIN)
      .send({ rating: 5, comment: "Too early" });
    expect(earlyReview.status).toBe(409);

    await bob.post(`/api/v1/errands/${id}/mark-done`).set("Origin", TEST_ORIGIN);
    await alice.post(`/api/v1/errands/${id}/confirm`).set("Origin", TEST_ORIGIN);

    // Helper cannot review
    const helperReview = await bob
      .post(`/api/v1/errands/${id}/review`)
      .set("Origin", TEST_ORIGIN)
      .send({ rating: 5 });
    expect(helperReview.status).toBe(403);

    // Requester creates review -> 201
    const reviewRes = await alice
      .post(`/api/v1/errands/${id}/review`)
      .set("Origin", TEST_ORIGIN)
      .send({ rating: 5, comment: "Very helpful and punctual!" });
    expect(reviewRes.status).toBe(201);
    expect(reviewRes.body.data.rating).toBe(5);

    // Duplicate review -> 409 REVIEW_EXISTS
    const dupReview = await alice
      .post(`/api/v1/errands/${id}/review`)
      .set("Origin", TEST_ORIGIN)
      .send({ rating: 4 });
    expect(dupReview.status).toBe(409);
    expect(dupReview.body.error.code).toBe("REVIEW_EXISTS");

    // Profile updated
    const updatedProfile = await alice.get(`/api/v1/users/${bobUser.id}`);
    expect(updatedProfile.status).toBe(200);
    expect(updatedProfile.body.data.averageRating).toBe(5);
    expect(updatedProfile.body.data.reviewCount).toBe(1);
    expect(updatedProfile.body.data.completedHelpCount).toBe(1);
    expect(updatedProfile.body.data.recentReviews).toHaveLength(1);
    expect(updatedProfile.body.data.recentReviews[0].errandId).toBeUndefined();
  });
});
