# HelpHive

**Small favors, stronger communities.**

HelpHive is a community-scoped errand board built on the MERN stack (MongoDB, Express.js, React.js, Node.js). Community members can post small everyday requests, discover nearby favors, volunteer to help, coordinate handovers privately, confirm completion, and leave one-way reviews.

## Tech Stack
- **Runtime:** Node.js 24+ (ES modules)
- **Backend:** Express 5, Mongoose, Zod, bcryptjs, jsonwebtoken, Helmet, express-rate-limit, Socket.IO
- **Frontend:** React 18, Vite, React Router, TanStack Query, Tailwind CSS, Lucide Icons, Socket.IO Client
- **Testing:** Vitest, Supertest, MongoDB (`MONGODB_TEST_URI` or `mongodb-memory-server`)

## Architecture
- **Single-origin modular monolith:** Express serves `/api/v1/*` and Socket.IO on `/socket.io`. In production, Express serves the built `client/dist` static SPA. In development, Vite proxies `/api` and `/socket.io` (with WebSocket upgrade) to the Express server.
- **Database-level concurrency:** Errand claims (`POST /api/v1/errands/:id/accept`) and all state transitions use atomic conditional `findOneAndUpdate` predicates so two simultaneous claimants never both succeed.
- **Privacy & Security:** HttpOnly `SameSite=Strict` JWT session cookies, exact `Origin` validation on all unsafe HTTP methods and Socket.IO handshakes, coarse 2-decimal-place coordinate rounding (~1 km) never exposed in DTOs, and participant-only coordination notes.

## Prerequisites
- Node.js 22+ (tested on `24.18.0`, see `.nvmrc`)
- MongoDB (local `mongod` or MongoDB Atlas URI)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. Configure environment variables:
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` with your `MONGODB_URI` and a strong random `JWT_SECRET` (at least 32 characters).

3. (Optional) Seed demo data:
   Set `ALLOW_SEED=true` in `server/.env` and run:
   ```bash
   npm run seed
   ```
   Seeded accounts are created in `campus-demo` and `residency-demo` with the password printed to the console (or `DEMO_PASSWORD` env var).

4. Run development servers (Express on `:5000`, Vite on `:5173`):
   ```bash
   npm run dev
   ```

5. Run automated tests:
   ```bash
   npm test
   ```

6. Production build & start:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Production Deployment (Render + MongoDB Atlas)
A [render.yaml](render.yaml) Blueprint is included for single-origin deployment (Express serves `client/dist` and `/api/v1` + `/socket.io` from one Web Service).

1. **MongoDB Atlas:** Create a cluster, an app database user (`readWrite` on the `helphive` database), and configure network access.
2. **Push to GitHub:** Commit and push the repository with `package-lock.json` files.
3. **Create Render Web Service:** Connect the repo (or use `render.yaml`).
   - **Build Command:** `npm ci && npm --prefix server ci && NODE_ENV=development npm --prefix client ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/v1/health`
4. **Environment Variables on Render:**
   - `NODE_ENV=production`
   - `TRUST_PROXY=true`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<random-32+-char-secret>`
   - `JWT_ISSUER=helphive`
   - `JWT_AUDIENCE=helphive-web`
   - `CLIENT_ORIGIN=https://<your-service>.onrender.com` (no trailing slash)
   - `ALLOW_SEED=false`
5. **Verify Live Deployment:** Check `GET /api/v1/health`, sign in, hard-refresh `/activity`, test geolocation prompt over HTTPS, and test two-browser Socket.IO updates.

## Documentation
- [API Contract](docs/API.md)
- [Test Report](docs/TEST_REPORT.md)

## Known Limitations (MVP)
- Community membership uses a static allowlist (`campus-demo`, `residency-demo`) without residency verification.
- Stateless 8-hour JWT sessions cannot be revoked server-side before expiry.
- No dispute resolution, abuse reporting, file/photo uploads, or multi-instance Socket.IO adapter.
