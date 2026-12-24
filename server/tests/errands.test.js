import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createAdminAndLogin,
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

async function createSampleErrand(agent, overrides = {}) {
  const res = await agent
    .post("/api/v1/errands")
    .set("Origin", TEST_ORIGIN)
    .send({
      title: "Borrow a scientific calculator",
      description: "Need a calculator for an afternoon class until 4 PM.",
      category: "BORROW",
      areaLabel: "Main Library Entrance",
      ...overrides,
    });
  return res;
}

describe("Errands Lifecycle, Concurrency, Privacy & Admin (T06–T15, T20–T23, T28)", () => {
  it("T06 & T07: creates errand and enforces owner-only edit", async () => {
    const { agent: alice } = await registerAndLogin(app, { name: "Alice", email: "a@test.com" });
    const { agent: bob } = await registerAndLogin(app, { name: "Bob", email: "b@test.com" });

    const invalid = await createSampleErrand(alice, { title: "Hi" });
    expect(invalid.status).toBe(400);

    const created = await createSampleErrand(alice);
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe("OPEN");
    const id = created.body.data.id;

    const bobEdit = await bob
      .patch(`/api/v1/errands/${id}`)
      .set("Origin", TEST_ORIGIN)
      .send({ title: "Hijacked title" });
    expect(bobEdit.status).toBe(403);

    const aliceEdit = await alice
      .patch(`/api/v1/errands/${id}`)
      .set("Origin", TEST_ORIGIN)
      .send({ title: "Borrow a graphing calculator" });
    expect(aliceEdit.status).toBe(200);
    expect(aliceEdit.body.data.title).toBe("Borrow a graphing calculator");
  });

  it("T08 & T28: filters by category, literal keyword search (safe against regex injection), and pagination", async () => {
    const { agent: alice } = await registerAndLogin(app, { name: "Alice", email: "a@test.com" });
    await createSampleErrand(alice, { title: "Borrow a [calculator]", category: "BORROW" });
    await createSampleErrand(alice, { title: "Share a cab to station", category: "TRANSPORT" });

    const borrowRes = await alice.get("/api/v1/errands?category=BORROW");
    expect(borrowRes.status).toBe(200);
    expect(borrowRes.body.data).toHaveLength(1);
    expect(borrowRes.body.meta.total).toBe(1);

    const regexLike = await alice.get("/api/v1/errands?q=%5Bcalculator%5D");
    expect(regexLike.status).toBe(200);
    expect(regexLike.body.data).toHaveLength(1);

    const badId = await alice.get("/api/v1/errands/not-an-object-id");
    expect(badId.status).toBe(400);
    expect(badId.body.error.code).toBe("INVALID_ID");
  });

  it("T09 & T10: cross-community returns 404 and self-accept returns 403", async () => {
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

    const created = await createSampleErrand(alice);
    const id = created.body.data.id;

    const divyaRead = await divya.get(`/api/v1/errands/${id}`);
    expect(divyaRead.status).toBe(404);

    const divyaClaim = await divya
      .post(`/api/v1/errands/${id}/accept`)
      .set("Origin", TEST_ORIGIN);
    expect(divyaClaim.status).toBe(404);

    const selfClaim = await alice
      .post(`/api/v1/errands/${id}/accept`)
      .set("Origin", TEST_ORIGIN);
    expect(selfClaim.status).toBe(403);
  });

  it("T11: concurrent claims result in exactly one 200 and one 409", async () => {
    const { agent: alice } = await registerAndLogin(app, { name: "Alice", email: "a@test.com" });
    const { agent: bob } = await registerAndLogin(app, { name: "Bob", email: "b@test.com" });
    const { agent: chirag } = await registerAndLogin(app, { name: "Chirag", email: "c@test.com" });

    const created = await createSampleErrand(alice);
    const id = created.body.data.id;

    const [resB, resC] = await Promise.all([
      bob.post(`/api/v1/errands/${id}/accept`).set("Origin", TEST_ORIGIN),
      chirag.post(`/api/v1/errands/${id}/accept`).set("Origin", TEST_ORIGIN),
    ]);

    const statuses = [resB.status, resC.status].sort();
    expect(statuses).toEqual([200, 409]);

    const winner = resB.status === 200 ? resB : resC;
    const loser = resB.status === 409 ? resB : resC;
    expect(winner.body.data.status).toBe("IN_PROGRESS");
    expect(loser.body.error.code).toBe("ERRAND_STATE_CONFLICT");
  });

  it("T12, T13, T14, T15, T20, T21: full lifecycle, release clears notes, privacy enforced", async () => {
    const { agent: alice } = await registerAndLogin(app, { name: "Alice", email: "a@test.com" });
    const { agent: bob } = await registerAndLogin(app, { name: "Bob", email: "b@test.com" });
    const { agent: chirag } = await registerAndLogin(app, { name: "Chirag", email: "c@test.com" });

    const created = await createSampleErrand(alice, {
      location: { lat: 31.254, lng: 75.706 },
    });
    const id = created.body.data.id;
    expect(created.body.data.hasLocation).toBe(true);
    expect(created.body.data.location).toBeUndefined();

    // Bob accepts
    await bob.post(`/api/v1/errands/${id}/accept`).set("Origin", TEST_ORIGIN);

    // T20: Chirag (nonparticipant) cannot view non-open detail
    const chiragDetail = await chirag.get(`/api/v1/errands/${id}`);
    expect(chiragDetail.status).toBe(404);

    // T21: Bob and Alice update own coordination notes
    const aliceNote = await alice
      .patch(`/api/v1/errands/${id}/coordination`)
      .set("Origin", TEST_ORIGIN)
      .send({ note: "Meet at north desk" });
    expect(aliceNote.status).toBe(200);
    expect(aliceNote.body.data.coordination.requesterNote).toBe("Meet at north desk");

    const bobNote = await bob
      .patch(`/api/v1/errands/${id}/coordination`)
      .set("Origin", TEST_ORIGIN)
      .send({ note: "On my way" });
    expect(bobNote.status).toBe(200);
    expect(bobNote.body.data.coordination).toEqual({
      requesterNote: "Meet at north desk",
      helperNote: "On my way",
    });

    // T15: Alice cannot confirm before Bob marks done
    const earlyConfirm = await alice
      .post(`/api/v1/errands/${id}/confirm`)
      .set("Origin", TEST_ORIGIN);
    expect(earlyConfirm.status).toBe(409);

    // T12: Chirag cannot mark done
    const chiragMarkDone = await chirag
      .post(`/api/v1/errands/${id}/mark-done`)
      .set("Origin", TEST_ORIGIN);
    expect(chiragMarkDone.status).toBe(404);

    // T13: Bob releases -> status OPEN, notes cleared, Chirag can claim
    const releaseRes = await bob
      .post(`/api/v1/errands/${id}/release`)
      .set("Origin", TEST_ORIGIN);
    expect(releaseRes.status).toBe(200);
    expect(releaseRes.body.data.status).toBe("OPEN");
    expect(releaseRes.body.data.coordination).toBeUndefined();

    const chiragAccept = await chirag
      .post(`/api/v1/errands/${id}/accept`)
      .set("Origin", TEST_ORIGIN);
    expect(chiragAccept.status).toBe(200);
    expect(chiragAccept.body.data.coordination).toEqual({
      requesterNote: "",
      helperNote: "",
    });

    // T14: Chirag marks done -> Alice confirms -> COMPLETED
    const doneRes = await chirag
      .post(`/api/v1/errands/${id}/mark-done`)
      .set("Origin", TEST_ORIGIN);
    expect(doneRes.status).toBe(200);
    expect(doneRes.body.data.status).toBe("AWAITING_CONFIRMATION");

    const confirmRes = await alice
      .post(`/api/v1/errands/${id}/confirm`)
      .set("Origin", TEST_ORIGIN);
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.status).toBe("COMPLETED");
    expect(confirmRes.body.data.coordination).toBeUndefined();
  });

  it("T22 & T23: cancel open vs active, and admin moderation isolation", async () => {
    const { agent: alice } = await registerAndLogin(app, { name: "Alice", email: "a@test.com" });
    const { agent: bob } = await registerAndLogin(app, { name: "Bob", email: "b@test.com" });
    const { agent: admin } = await createAdminAndLogin(app, { communityId: "campus-demo" });
    const { agent: otherAdmin } = await createAdminAndLogin(app, {
      name: "Other Admin",
      email: "admin@residency.test",
      communityId: "residency-demo",
    });

    const e1 = (await createSampleErrand(alice)).body.data.id;
    const e2 = (await createSampleErrand(alice)).body.data.id;

    // Member cannot access admin route
    const memberAdmin = await bob.get("/api/v1/admin/errands");
    expect(memberAdmin.status).toBe(403);

    // Other-community admin gets 404 on e1
    const crossAdminCancel = await otherAdmin
      .post(`/api/v1/admin/errands/${e1}/cancel`)
      .set("Origin", TEST_ORIGIN)
      .send({ reason: "Cross community test" });
    expect(crossAdminCancel.status).toBe(404);

    // Same-community admin cancels e1
    const adminCancel = await admin
      .post(`/api/v1/admin/errands/${e1}/cancel`)
      .set("Origin", TEST_ORIGIN)
      .send({ reason: "Duplicate listing" });
    expect(adminCancel.status).toBe(200);
    expect(adminCancel.body.data.status).toBe("CANCELLED");

    // Bob claims e2 -> Alice cannot cancel active e2
    await bob.post(`/api/v1/errands/${e2}/accept`).set("Origin", TEST_ORIGIN);
    const activeCancel = await alice
      .post(`/api/v1/errands/${e2}/cancel`)
      .set("Origin", TEST_ORIGIN);
    expect(activeCancel.status).toBe(409);
  });
});
