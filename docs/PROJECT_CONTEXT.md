# RapidResQ Project Context

This is the durable product and architecture reference. For verified implementation state, see [PROJECT_STATUS.md](PROJECT_STATUS.md); for chronology and decisions, see [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) and [DECISION_LOG.md](DECISION_LOG.md). Existing product requirements and design references remain in [PRD](prd/PRD.md), [SRS](srs/SRS.md), [SAD](architecture/SAD.md), [DDD](database/DDD.md), [system architecture](architecture/SYSTEM_ARCHITECTURE.md), [request flow](architecture/REQUEST_FLOW.md), and [API specification](api/API_SPEC.md).

## Product idea

RapidResQ is an intelligent emergency response and incident management platform. The project addresses slow, fragmented emergency reporting, inaccurate incident locations, weak coordination, duplicate reports, and limited visibility for responders and administrators. Its vision is faster and better coordinated response through location-aware incident management and real-time communication. Objectives include reducing response time, improving location accuracy and coordination, tracking incidents, notifying users, preserving history, and supporting operations analytics. These are product goals, not measured outcomes.

## Users and core functionality

- **Citizens:** register and authenticate, report emergencies with location and optional images, follow incident status, and apply to become a responder. Citizen emergency records are ownership-scoped; responder applications remain attached to the shared User record until Admin review.
- **Responders:** approved responders receive assignments, see assigned emergencies, update lifecycle state, and maintain availability/location. Applicants remain citizens until an Admin approves the application; see project status for implementation and verification.
- **Admins:** view operational summaries, inspect emergencies and timelines, coordinate manual or nearest-responder assignment, review responders, notifications, and export emergency data. The current Admin web interface implements many of these workflows.

The product requirements are broader than the current implementation. Mobile applications, a complete citizen UI, live operational collaboration, and production deployment are not implied by the documentation descriptions.

## Locked stack and repository shape

The project instructions in [AGENTS.md](../AGENTS.md) lock the stack:

- Monorepo; Node.js, Express, TypeScript backend; React, TypeScript, Vite frontend.
- MongoDB and Mongoose; JWT and bcrypt; Zod validation; Pino logging; Socket.IO real-time transport.
- Google Maps using `@vis.gl/react-google-maps`; API prefix `/api/v1`.
- Avoid framework replacement, unnecessary dependencies, hidden TypeScript errors, and unrelated refactors.

Current top-level structure:

```text
apps/
  api/       Express API, modular backend
  admin/     One React/Vite SPA containing Admin and responder routes
docs/        Product, architecture, API, milestone, and continuity records
```

The root `package.json` is project metadata and has no workspace scripts. App commands are defined in `apps/api/package.json` and `apps/admin/package.json`.

## Backend architecture

The API mounts module routers under `/api/v1` in `apps/api/src/routes/index.ts`; `app.ts` also mounts health and Swagger UI. Modules use routes, middleware, controllers, services, repositories, models, validation, and types. Current modules include auth, users, emergency, responders, dashboard, notifications, and timeline. Authentication and validation are middleware concerns; MongoDB access uses Mongoose repositories/models. Responder applications, status, reviewer, and decision note are stored on User; only Admin review can promote an applicant to responder.

Use the actual route definitions and OpenAPI annotations as the current contract source. The maintained `docs/api/API_SPEC.md` is stale: it describes older `/incidents` paths and calls implemented endpoints planned. Do not infer live behavior from it without source verification.

## Frontend architecture

`apps/admin` is the only frontend application. It uses React Router, Zustand auth state, an Axios API client with a JWT bearer-token interceptor, shared TypeScript API/data types, and CSS organized by pages/components. The same SPA has protected Admin routes and responder routes. There is no separate responder app or citizen app; both workspaces and the responder application flow share the React/Vite SPA. The existing Admin layout should be preserved when extending responder functionality.

## Database and emergency lifecycle

MongoDB/Mongoose stores users, emergencies, timeline events, and notifications. Responder identity, role, availability, and GeoJSON location are fields on the shared User model; an independent responder collection described in older DDD prose is not the current model. Emergencies reference their reporting user and optional assigned responder, store GeoJSON location, category, priority, images, timestamps, and status.

Source currently defines statuses `pending`, `accepted`, `in_progress`, `completed`, and `cancelled`. Normal responder flow is pending → accepted → in progress → completed. Rejection returns an accepted emergency to pending and releases its assignment. Completion releases the assignment/availability according to backend lifecycle logic. Admin assignment and auto-assignment use server-side eligibility and concurrency checks. These rules are implemented across the emergency service/repository; backend authorization remains authoritative.

## Authentication, authorization, and API conventions

JWT bearer tokens are issued by login/register, stored by the current SPA in local storage, attached by the shared Axios client, and verified by `/api/v1/auth/me` at startup. Backend routes use authentication and role authorization middleware; emergency reads are visibility-scoped by role in the current source. Frontend route guards improve navigation but are not the security boundary.

JSON responses generally use `{ success, message?, data? }`; errors use the project error middleware or route-specific response envelope. Preserve existing routes, response envelopes, and lifecycle semantics. Validate input with Zod and do not expose password hashes or unrelated user data.

## Real-time and maps

Socket.IO is initialized alongside the HTTP server from `apps/api/src/server.ts`. Socket connections authenticate `handshake.auth.token` with the existing JWT verifier, then load the current User record. Missing/invalid/expired tokens, nonexistent or inactive users, and responders with an explicit non-approved application status are rejected. A typed identity containing the database user ID and role is attached to `socket.data`; client-supplied identity/role is ignored. Legacy responders without an application status retain the existing HTTP authorization compatibility behavior. Authenticated sockets join only a server-derived `user:<id>` room; Admins also join `role:admin`. No client room-join event exists. Emergency events use the typed contracts in `apps/api/src/core/socket/socket.ts` and are delivered to Admins plus the reporter and/or assigned responder IDs authorized by the persisted operation. Event payloads contain only emergency ID, status, category, priority, and timestamp. The Admin/responder/citizen SPA now has one shared Socket.IO client, authenticates with the stored JWT after auth bootstrap, disconnects on logout, and subscribes to all seven event contracts to refresh authorized REST data and show workspace feedback. Build/lint are verified; browser delivery and account-revocation during a live connection have not been tested. Keep Socket.IO as the selected real-time technology.

The Admin frontend has a Google Maps component and emergency/responder marker components using `@vis.gl/react-google-maps`, gated by `VITE_GOOGLE_MAPS_API_KEY`. The current Admin dashboard renders the map without passing live records. Do not claim live map tracking is complete until data flow and browser behavior are verified.

## Constraints and architecture decisions

Project constraints and workflow are maintained in [AGENTS.md](../AGENTS.md). Existing accepted ADRs are [ADR-001](decisions/ADR-001.md) (Express backend), [ADR-002](decisions/ADR-002.md) (MongoDB/Mongoose), [ADR-003](decisions/ADR-003.md) (JWT), and [ADR-004](decisions/ADR-004.md) (layered architecture). The repository's SAD also lists React Native and ADR-005/006, but corresponding ADR files are absent and the actual frontend is React/Vite. Treat the SAD's React Native description as stale, not as permission to replace the established web stack. See [DECISION_LOG.md](DECISION_LOG.md) for reconciliation and further project constraints.
