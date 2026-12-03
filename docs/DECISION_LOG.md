# RapidResQ Decision Log

This file indexes existing decisions and records current architecture facts needed to interpret older documents. It does not replace the original ADRs or project instructions.

| Decision | Reason / current status | Related records and source |
|---|---|---|
| Node.js + Express + TypeScript backend | **Accepted; current.** Provides the established API/runtime. | [ADR-001](decisions/ADR-001.md), `apps/api/package.json`, `apps/api/src/app.ts`. |
| MongoDB + Mongoose | **Accepted; current.** Document persistence and GeoJSON queries. | [ADR-002](decisions/ADR-002.md), `apps/api/src/modules/*/*.model.ts`. |
| JWT authentication | **Accepted; current.** Bearer tokens are used for REST requests and current SPA session bootstrapping. Revocation/refresh remains a limitation in ADR. | [ADR-003](decisions/ADR-003.md), auth routes/middleware and `apps/admin/src/api/client.ts`. |
| Layered backend modules | **Accepted; current.** Routes/controllers/services/repositories/models separate responsibilities. | [ADR-004](decisions/ADR-004.md), `apps/api/src/modules/`. |
| React + TypeScript + Vite web app | **Current project constraint.** Admin and responder interfaces share `apps/admin`; do not split or replace without explicit approval. | [AGENTS.md](../AGENTS.md), `apps/admin/package.json`, `apps/admin/src/routes/AppRoutes.tsx`. |
| Zod validation, Pino logging, Socket.IO, Google Maps | **Current locked choices.** Socket.IO and maps are only partially integrated; keeping a technology is not evidence of feature completion. | [AGENTS.md](../AGENTS.md), API/frontend package files, `apps/api/src/core/socket/socket.ts`, `apps/admin/src/components/map/`. |
| `/api/v1` API prefix and existing JSON contracts | **Current convention.** Preserve routes and response envelopes. | `apps/api/src/app.ts`, `apps/api/src/routes/index.ts`, route controllers. |
| Role-based route authorization and server-side resource visibility | **Current security design.** Frontend guards are navigation controls only; APIs must enforce role/ownership rules. Current emergency reads are scoped, but source review shows authorization is not uniform across every emergency mutation route; do not generalize the read policy to all operations. | `apps/api/src/middleware/authorize.middleware.ts`, emergency/responder route definitions and services; [PROJECT_STATUS.md](PROJECT_STATUS.md). |
| Shared User model for citizen/admin/responder | **Current implementation.** Role, availability and location belong to the user; there is no separate responder model/collection in the inspected schema. | `apps/api/src/modules/users/user.model.ts`; older [DDD](database/DDD.md) prose is stale on this point. |
| GeoJSON location storage and geospatial lookup | **Current implementation.** Emergency and user locations use GeoJSON coordinates and geospatial indexes/queries for nearby and nearest-responder workflows. | `apps/api/src/modules/emergency/emergency.model.ts`, `apps/api/src/modules/users/user.model.ts`, responder/emergency repositories. |
| Emergency lifecycle and assignment must be enforced server-side | **Current implementation principle.** Conditional repository operations and service checks protect status, ownership, assignment, and availability consistency. | `apps/api/src/modules/emergency/emergency.service.ts`, `emergency.repository.ts`; [F2.2](milestones/F2.2.md). |
| Responder emergency reads are assignment-scoped | **Current source behavior.** UI filtering is not a security boundary. | `apps/api/src/modules/emergency/emergency.repository.ts`; F2.2.2 notes. |
| React Native mobile client | **Proposed/stale documentation, not current repo architecture.** No app or package exists. The current locked frontend is React/Vite. | [SAD](architecture/SAD.md), [SRS](srs/SRS.md) versus AGENTS and `apps/`. |
| ADR-005 Socket.IO and ADR-006 layered architecture | **Mentioned but not recorded as standalone ADRs.** SAD lists them; only ADR-001 through ADR-004 files exist. Socket.IO package/server initialization exist, but functional event architecture is pending. | [SAD](architecture/SAD.md), `docs/decisions/`, `apps/api/src/core/socket/socket.ts`. |

## Documentation reconciliation

- `docs/api/API_SPEC.md` is materially stale: it labels auth and incident endpoints planned and uses `/incidents`; current source mounts `/auth`, `/emergency`, `/responders`, `/timeline`, `/notifications`, and `/dashboard` under `/api/v1`.
- `docs/database/DDD.md` describes separate responders/incidents and older status/field names. Current source uses `users` and `emergencies`, with responder fields on User and statuses defined in `emergency.model.ts`.
- SAD/SRS describe React Native and sometimes Mapbox, while the actual project constraint/package set is React/Vite and Google Maps. Existing documents are preserved; consult source and AGENTS for current implementation.
