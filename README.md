# Coy — Discover Tab (Part B)

A standalone, mobile-first Next.js implementation of a swipe-based **Discover** tab alongside a blank **Home** placeholder tab.

## Features

- **Tab Shell**: Bottom tab bar with a blank **Home** tab (`/`) and the **Discover** tab (`/discover`).
- **32 Seeded Profiles**: Mock profiles with name, age, photo (with offline gradient/initials fallback), bio, city/college, and interests—including pre-seeded incoming likes for mutual match demos.
- **Swipe Experience**:
  - Pointer/touch drag gestures on mobile and desktop with real-time `LIKE` / `NOPE` stamps and smooth fly-off animations.
  - Accessible Pass (`✕`) and Like (`♥`) action buttons plus Left/Right arrow keyboard shortcuts.
  - Clear empty state once all profiles have been swiped.
- **Mutual-Only Matching & Privacy**:
  - `GET /feed` (and `/api/feed`) strictly strips server-side `likedCurrentUser` flags so incoming likes are never revealed unless mutual.
  - `POST /swipe` (and `/api/swipe`) records swipes idempotently and returns `{ matched: true, match }` only on mutual likes, triggering the **"It's a match!"** modal (`<dialog>`).
  - `GET /matches` (and `/api/matches`) returns mutual matches.
- **Persistence**: Uses Node's built-in SQLite (`node:sqlite`, stored in `data/coy.db`) so swipes and matches persist across page reloads.

## Requirements

- Node.js `>= 22.0.0` (uses built-in `node:sqlite`)

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000/discover` (or `http://localhost:3000` for the blank Home tab).

To reset demo swipes/matches, stop the server and delete `data/coy.db`.

## Running Tests

```bash
npm test
```
