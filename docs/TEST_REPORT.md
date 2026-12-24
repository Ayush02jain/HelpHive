# HelpHive Test Report

**Run date:** 2026-12-24  
**Runtime:** Node.js `v24.18.0`, Vitest `v3.2.7`, Supertest, `mongodb-memory-server`  
**Command:** `npm test` (`npm --prefix server test`)

## Automated Integration Test Results
- **Test files:** 5 passed (5)
- **Tests:** 17 passed (17)
- **Duration:** 43.11s

### Coverage by Suite
| Suite | Scenarios Covered | Status |
|---|---|---|
| `server/tests/auth.test.js` | T01–T05 (register, duplicate email, invalid input, role injection, login/401, logout/me, missing/wrong Origin 403, API JSON 404) | Passed (6/6) |
| `server/tests/errands.test.js` | T06–T15, T20–T23, T28 (create, owner edit, category/literal keyword search, invalid ObjectId, cross-community 404, self-accept 403, concurrent claim 200+409, full lifecycle, release clears notes, participant-only notes, admin moderation isolation) | Passed (6/6) |
| `server/tests/review.test.js` | T16–T17 (review before completion 409, helper review 403, requester review 201, duplicate review 409 `REVIEW_EXISTS`, derived profile stats & recent reviews) | Passed (1/1) |
| `server/tests/geolocation.test.js` | T18–T19 (`$geoNear` radius filtering, nearest-first ordering, cross-community exclusion, normal board fallback) | Passed (1/1) |
| `server/tests/realtime_and_prod.test.js` | T24–T26, T29 (Socket.IO unauthenticated/wrong-Origin rejection, live `board:invalidate` & `errand:updated` events, production SPA HTML fallback vs JSON API 404, 100 KB payload 413, auth rate limit 429) | Passed (3/3) |

## Production Build Verification
- **Command:** `npm run build` (`vite build`)
- **Result:** Passed (`1687 modules transformed`, `dist/index.html`, CSS, and JS generated in `client/dist/`).

## Manual / Browser Scenarios Remaining
- T27: Visual & keyboard check in a live browser at 360px, 768px, and desktop widths (requires a running MongoDB URI for `npm run dev` or `npm start`).
