# RapidResQ Next Steps

## Current milestone

**F2.6 — Maps and Live Responder Tracking.** F2.6.1 connects real emergency and responder records to the Admin map. F2.5.4 browser verification remains pending. F2.5.1 authenticates Socket.IO connections, F2.5.2 emits authorized server events, and F2.5.3 adds authenticated frontend subscriptions and workspace refresh feedback. Browser verification remains outstanding; see [PROJECT_STATUS.md](PROJECT_STATUS.md) for verification qualifications.

## Completed tickets

- **M1:** backend initialization (documented complete).
- **M2:** authentication module (documented complete).
- **F2.2.1–F2.2.6:** emergency management Admin UI and integration/hardening (milestone notes report implementation and build/lint checks; runtime remains pending).
- **F2.3.1:** responder application foundation (source and milestone note present; build/lint recorded as passing; runtime not tested).
- **F2.3.2:** responder emergency list/details and lifecycle actions (source and milestone note present; frontend build and configured Oxlint pass; runtime not tested).
- **F2.4:** citizen workspace and emergency reporting (source implemented; Admin build/lint and API build pass; browser not tested).
- **F2.4.1:** automated API integration/security checks (isolated MongoDB suite passes; Admin/API builds and Admin lint pass; browser not tested).
- **F2.4.2:** responder application submission and Admin approval/rejection (API integration and database scenarios pass; Admin/API builds and Admin lint pass; browser not tested).
- **F2.5.1:** Socket.IO connection authentication and authorization (JWT verification, current User lookup, active/approval checks, typed database-derived identity; isolated Socket.IO integration/security checks pass; no events, rooms, or frontend connection).
- **F2.5.2:** secure emergency realtime event contracts and server-side delivery (server-derived user/Admin rooms; seven event types emitted after successful persisted operations; isolated recipient, payload, and failure-path tests pass; frontend subscriptions not implemented).
- **F2.5.3:** shared authenticated frontend Socket.IO client and Admin/responder/citizen subscriptions (refreshes authorized REST data and displays realtime feedback; Admin build/lint pass; browser behavior not tested).

## Active and recommended ticket

There is no active ticket recorded in repository metadata. Recommended next ticket: **F2.5.4 — Browser verification of realtime emergency subscriptions** (proposed; not started). Verify Admin dashboard/list updates, responder assignment/lifecycle updates, citizen history/detail updates, connection loss/reconnect behavior, and cross-user isolation in a browser. F2.4.3 citizen/responder application verification, F2.3.3 responder runtime hardening, and F2.2.7 Admin browser verification remain pending. Do not treat suggested tickets as started until scope is accepted and work begins.

### Dependencies

- Preserve the existing JWT store/client, role checks, `/api/v1` contracts, and emergency lifecycle routes.
- Use the existing responder-scoped `GET /api/v1/emergency` list and existing lifecycle endpoints; inspect current route/service authorization before each change.
- Keep Socket.IO as the real-time technology. Authentication, typed event contracts, server-derived user/Admin rooms, and event delivery for existing emergency operations are implemented.
- Do not trust client-supplied IDs, roles, or room names. Recipients must come from persisted emergency reporter/assignment state and the authenticated database identity. There are no client room-join handlers.
- F2.2.7 runtime verification remains separate from the proposed F2.4.3 browser verification ticket. Use an isolated test account/environment for runtime scenarios.

### F2.5.4 planning criteria

- Exercise the implemented frontend subscriptions using the documented F2.5.2 contract.
- Confirm Admin, reporter, and assigned responder UI refreshes without exposing another citizen's emergency.
- Exercise logout, invalid/expired authentication, temporary disconnect, and reconnect behavior.
- Existing HTTP routes/contracts and emergency lifecycle behavior remain unchanged.

## Other pending work and known limitations

- Perform F2.2.7 browser verification; prior attempt did not confirm the authenticated Dashboard.
- Verify F2.2/F2.3.1/F2.3.2 role, data-scope, lifecycle, refresh, and rendering behavior against a configured API/database.
- Dashboard counts and list now load all API pages; large assignment histories may require multiple sequential requests.
- Maps do not yet receive live emergency/responder records from the Admin dashboard.
- Socket.IO authentication, event contracts, server-derived rooms, and event delivery are implemented and integration-tested. Frontend subscriptions are implemented and build/lint verified; browser verification is pending.
- Citizen/responder application source and API integration/security checks are present. Image upload/storage, map-based location picking, mobile client, production deployment, and browser end-to-end tests are absent.
- API_SPEC, DDD, SAD/SRS contain stale descriptions; update them when their endpoint/schema scope is next changed rather than duplicating their content here.

## Worktree caution

At this audit, the repository has substantial pre-existing modified/untracked API, frontend, milestone, instruction, and Playwright artifact paths. Inspect `git status --short` before editing. Preserve all existing work; do not commit or push without explicit request.
