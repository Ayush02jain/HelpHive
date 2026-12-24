# HelpHive REST API & Socket.IO Contract

Base URL: `/api/v1`

All successful responses use `{ "data": ... }` (with `"meta": { page, limit, total, totalPages }` for lists).  
All error responses use `{ "error": { "code": "...", "message": "...", "details": [...] } }`.

## Public Endpoints
- `GET /health` — Returns `200` when MongoDB is connected, `503` otherwise.
- `GET /communities` — Returns the allowlisted communities (`campus-demo`, `residency-demo`).

## Authentication (`/auth`)
- `POST /auth/register` — `{ name, email, password, communityId }` -> `201 MeDTO` + HttpOnly `helphive_session` cookie.
- `POST /auth/login` — `{ email, password }` -> `200 MeDTO` + cookie.
- `POST /auth/logout` — `{}` -> `200 { loggedOut: true }`, clears cookie.
- `GET /auth/me` — Session required -> `200 MeDTO`.

## Errands (`/errands`)
All endpoints require an authenticated session and are scoped to `req.user.communityId`.
- `GET /errands?category=&q=&page=1&limit=12` — Open errands on the community board.
- `POST /errands/search` — `{ category?, q?, page?, limit?, location: { lat, lng }, radiusKm: 1|3|5|10 }` -> Open errands within `radiusKm` ordered nearest-first using `$geoNear`.
- `GET /errands/mine?view=posted|accepted&page=1&limit=12` — User's posted or accepted errands across all statuses.
- `POST /errands` — `{ title, description, category, areaLabel, location? }` -> `201 DetailDTO`.
- `GET /errands/:id` — `200 DetailDTO` (non-open errands return `404` to non-participants).
- `PATCH /errands/:id` — Owner only, `OPEN` only -> `200 DetailDTO`.
- `POST /errands/:id/accept` — Non-owner, `OPEN` only -> `200 DetailDTO` (`409 ERRAND_STATE_CONFLICT` on concurrent claim).
- `POST /errands/:id/release` — Assigned helper, `IN_PROGRESS` only -> `200 BoardDTO` (clears notes).
- `POST /errands/:id/mark-done` — Assigned helper, `IN_PROGRESS` only -> `200 DetailDTO`.
- `POST /errands/:id/confirm` — Owner, `AWAITING_CONFIRMATION` only -> `200 DetailDTO` (clears notes).
- `POST /errands/:id/cancel` — Owner, `OPEN` only -> `200 DetailDTO`.
- `PATCH /errands/:id/coordination` — Active participant (`IN_PROGRESS` / `AWAITING_CONFIRMATION`), `{ note }` -> `200 DetailDTO`.
- `POST /errands/:id/review` — Owner, `COMPLETED` only, `{ rating: 1..5, comment? }` -> `201 ReviewDTO` (`409 REVIEW_EXISTS` on duplicate).

## Users (`/users`)
- `GET /users/:id` — Same-community session -> `200 ProfileDTO` (derived `completedHelpCount`, `averageRating`, `reviewCount`, up to 10 `recentReviews`).
- `PATCH /users/me` — Session -> `{ name?, bio? }` -> `200 MeDTO`.

## Admin (`/admin`)
Requires `role === "ADMIN"` and scoped to admin's community.
- `GET /admin/errands?page=1&limit=12` — Open errands in community.
- `POST /admin/errands/:id/cancel` — `{ reason }` -> `200 BoardDTO`.

## Socket.IO Events (`/socket.io`)
Authenticated via `helphive_session` cookie + `Origin` check on handshake. Rooms are server-assigned: `community:<communityId>` and `user:<userId>`.
- `board:invalidate` -> `{}` (sent to community room)
- `errand:updated` -> `{ errandId, updatedAt }` (sent to participant user rooms)
- `profile:updated` -> `{ userId }` (sent to reviewee user room)
