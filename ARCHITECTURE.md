# Architecture

## System Diagram

```mermaid
flowchart LR
    U[User Browser] -->|HTTP/REST| FE[React + Vite Frontend]
    U -->|WebSocket| WS[WebSocket Server]
    FE -->|Axios| API[Express API]
    API --> SVC[Services Layer]
    SVC --> DB[(MongoDB)]
    SVC --> SIM[Simulation Engine]
    SIM --> GEN[Generator]
    SIM --> DEL[Delivery]
    DEL --> WS
    DEL --> DB
    SVC --> AI[OpenAI API]
    API --> AUTH[Auth Middleware JWT]
```

## Components

- **Frontend**: React SPA, React Router, Axios, Tailwind. Pages & feature components. WebSocket client hook.
- **Backend**: Express 5 REST API + `ws` WebSocket server sharing one HTTP server.
- **Services**: business logic (match, simulation, prediction, chat, askMatch, moderation).
- **Data**: MongoDB via Mongoose.

## Data Model

- User { name, email, password(hash), role, avatar }
- Match { teams[], overs, venue, status, score, winner, timestamps }
- Over { match, number, balls[], runs, wickets }
- Ball { match, over, ballNo, outcome, runs, wicket, extras }
- Chat { match, user, message, createdAt }
- Prediction { user, match, prediction, points }

## Real-Time Flow

1. Admin starts simulation → service loop begins.
2. Generator produces ball outcome.
3. Delivery persists Ball/Over, updates Match score.
4. WebSocket broadcasts `ball`, `over`, `scorecard`, `commentary` to match subscribers.
5. Frontend hook updates UI.

## Trade-offs

- Single Node process hosts HTTP + WS: simple deploy, but limits horizontal scaling; sticky sessions needed for scale.
- In-process simulation loop: easy state management, but crash loses in-flight match state (mitigated by DB persistence per ball).
- MongoDB flexible schema speeds iteration; requires careful validation in services.
- OpenAI calls add latency; ask-match is request/response, not streamed.
- Cookie-based JWT: XSS-safe but requires CSRF awareness; CORS configured per origin.
- Polling avoided via WS; reconnect logic needed on client for resilience.
- Tailwind v4 + Vite keeps bundle small but locks to modern browsers.
