# Krikbuzz — Live Cricket Match Simulation Platform

Krikbuzz is a full-stack, real-time cricket match simulation platform. It simulates ball-by-ball cricket matches, streams live commentary via WebSockets, supports user authentication, predictions, leaderboards, chat, and an AI assistant that answers match-related questions. Admins can create matches and control simulation flow.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
6. [Environment Variables](#environment-variables)
7. [Running the App](#running-the-app)
8. [Backend Architecture](#backend-architecture)
9. [Frontend Architecture](#frontend-architecture)
10. [Real-Time Layer (WebSocket)](#real-time-layer-websocket)
11. [Simulation Engine](#simulation-engine)
12. [Authentication & Authorization](#authentication--authorization)
13. [API Reference](#api-reference)
14. [Database Models](#database-models)
15. [Admin Panel](#admin-panel)
16. [Chat & Moderation](#chat--moderation)
17. [Predictions & Leaderboard](#predictions--leaderboard)
18. [AI Match Assistant](#ai-match-assistant)
19. [Scripts](#scripts)
20. [Linting & Formatting](#linting--formatting)

---

## Overview

Krikbuzz replicates the experience of following a live cricket match. A match is created by an admin with two teams, overs, and venue. The simulation engine generates ball-by-ball outcomes (runs, wickets, extras) based on configurable probabilities, updates the scorecard in real time, and broadcasts events to connected clients over WebSockets. Users can chat, place predictions, view leaderboards, and ask an AI assistant questions about the ongoing match.

---

## Features

- Ball-by-ball cricket match simulation with realistic outcome distribution.
- Real-time scorecard, over summary, and ball feed streamed via WebSocket.
- Live AI-generated commentary for each ball.
- User registration, login, profile management with JWT + cookie auth.
- Role-based access control (user / admin).
- Admin dashboard to create matches and start/stop/pause simulation.
- In-match chat with rate limiting and moderation.
- Match predictions with scoring and global leaderboard.
- AI match assistant (ask questions about current match state).
- Responsive React UI with Tailwind CSS.
- MongoDB persistence for matches, balls, overs, users, chats, predictions.

---

## Tech Stack

### Backend

- Node.js (ES modules)
- Express 5
- MongoDB + Mongoose 9
- WebSocket (`ws`)
- JWT + cookie-parser
- bcrypt
- express-validator
- nodemailer + mailgen
- OpenAI SDK

### Frontend

- React 19
- Vite 8
- React Router 7
- Axios
- Tailwind CSS 4
- lucide-react

---

## Project Structure

```
Krikbuzz/
├── README.md
├── .gitignore
├── server/
│   ├── package.json
│   ├── .env
│   ├── public/images/
│   └── src/
│       ├── index.js
│       ├── app.js
│       ├── constants.js
│       ├── config/
│       ├── db/
│       ├── models/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── middlewares/
│       ├── validators/
│       ├── utils/
│       └── scripts/
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── pages/
        ├── components/
        ├── context/
        ├── hooks/
        ├── routes/
        ├── api/
        └── services/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm

### Clone

```bash
git clone <repo-url>
cd Krikbuzz
```

---

## Environment Variables

### server/.env

```
PORT=8000
MONGODB_URI=mongodb://localhost:27017/krikbuzz
CORS_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
SMTP_HOST=...
SMTP_PORT=...
SMTP_USER=...
SMTP_PASS=...
OPENAI_API_KEY=...
```

### frontend/.env

```
VITE_API_BASE_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

---

## Running the App

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Seed admin

```bash
cd server
npm run seed:admin
```

---

## Backend Architecture

Entry point `src/index.js` connects to MongoDB and starts the HTTP + WebSocket server. `src/app.js` configures Express middleware (cors, json, cookies, error handler) and mounts routes under `/api`.

Routes:

- `/api/healthcheck`
- `/api/auth`
- `/api/matches`
- `/api/balls`
- `/api/predictions`
- `/api/chat`
- `/api/simulation`
- `/api/ask-match`

Controllers delegate to services. Services encapsulate business logic and DB access. Validators (express-validator) guard inputs. Auth middleware verifies JWT; role middleware enforces admin.

---

## Frontend Architecture

React SPA with React Router. Auth context manages user session. Pages: Home, MatchDetails, Profile, Login, Signup, AdminDashboard, CreateMatch. Components organized by feature: scoreboard, match, predictions, chat, ai, layout. API modules use Axios with base URL from env. WebSocket client hook subscribes to match channels.

---

## Real-Time Layer (WebSocket)

`websocket.service.js` maintains a registry of connected clients keyed by match. On simulation events (ball, over, match end), the server broadcasts payloads to all subscribers of that match. Frontend `useMatchSocket` hook connects, subscribes, and updates local state.

Event types: `ball`, `over`, `scorecard`, `commentary`, `match_status`, `chat`.

---

## Simulation Engine

`simulation.service.js` orchestrates a match loop. `simulation-generator.service.js` produces ball outcomes using weighted probabilities (dot, 1-6 runs, wicket, wide, no-ball). `simulation-delivery.service.js` persists balls/overs and triggers broadcasts. `match-result.service.js` finalizes match and computes winner. Config in `config/simulation.config.js` tunes delays, probabilities, and over counts.

---

## Authentication & Authorization

JWT access + refresh tokens stored in httpOnly cookies. `auth.middleware.js` verifies access token and attaches user. `role.middleware.js` checks `role === 'admin'`. Passwords hashed with bcrypt. Email flows use nodemailer + mailgen.

---

## API Reference

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/refresh`

### Matches

- `GET /api/matches`
- `GET /api/matches/:id`
- `POST /api/matches` (admin)
- `PATCH /api/matches/:id` (admin)

### Balls

- `GET /api/balls/match/:matchId`

### Simulation

- `POST /api/simulation/start/:matchId` (admin)
- `POST /api/simulation/stop/:matchId` (admin)
- `POST /api/simulation/pause/:matchId` (admin)

### Predictions

- `POST /api/predictions`
- `GET /api/predictions/match/:matchId`
- `GET /api/predictions/leaderboard`

### Chat

- `GET /api/chat/match/:matchId`
- `POST /api/chat/match/:matchId`

### Ask Match (AI)

- `POST /api/ask-match`

### Health

- `GET /api/healthcheck`

---

## Database Models

- `User` — name, email, password, role, avatar
- `Match` — teams, overs, venue, status, score, winner
- `Ball` — match, over, ball number, outcome, runs, wicket
- `Over` — match, over number, balls, runs, wickets
- `Chat` — match, user, message, timestamp
- `Prediction` — user, match, prediction, points

---

## Admin Panel

Admins access `/admin` routes. Can create matches (teams, overs, venue), view all matches, start/stop/pause simulation. Protected by `AdminRoute` on frontend and role middleware on backend.

---

## Chat & Moderation

Chat messages are rate-limited per user via `chatRateLimit.middleware.js`. `moderation.service.js` filters prohibited content. Messages persisted and broadcast over WebSocket.

---

## Predictions & Leaderboard

Users submit predictions before/during match. `prediction.service.js` scores predictions when match ends. Leaderboard aggregates user points across matches.

---

## AI Match Assistant

`askMatch.service.js` builds a context prompt from current match state (score, overs, recent balls) and calls OpenAI to answer user questions. Endpoint: `POST /api/ask-match`.

---

## Scripts

- `npm run dev` — start backend with nodemon
- `npm start` — start backend (production)
- `npm run seed:admin` — seed an admin user

---

## Linting & Formatting

Frontend: `npm run lint` (oxlint). Backend uses Prettier (`.prettierrc`).

---
