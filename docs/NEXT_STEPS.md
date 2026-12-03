# RapidResQ Next Steps

## Current milestone

**F2 — frontend development.** F2.2 emergency management work is documented as implemented through F2.2.6; F2.2.7 browser runtime verification remains deferred. F2.3.1 responder application foundation is implemented in source. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for verification qualification.

## Completed tickets

- **M1:** backend initialization (documented complete).
- **M2:** authentication module (documented complete).
- **F2.2.1–F2.2.6:** emergency management Admin UI and integration/hardening (milestone notes report implementation and build/lint checks; runtime remains pending).
- **F2.3.1:** responder application foundation (source and milestone note present; build/lint recorded as passing; runtime not tested).

## Active and recommended ticket

There is no active ticket recorded in repository metadata. Recommended next ticket: **F2.3.2 — responder emergency workflows**. Do not treat it as started until scope is accepted and work begins.

### Dependencies

- Preserve the existing JWT store/client, role checks, `/api/v1` contracts, and emergency lifecycle routes.
- Use the existing responder-scoped `GET /api/v1/emergency` list and existing lifecycle endpoints; inspect current route/service authorization before each change.
- Keep Socket.IO as the real-time technology. Add event use only if specified and supported by server implementation; current server is connection logging only.
- F2.2.7 runtime verification is useful but not a code dependency for F2.3.2. Use an isolated test account/environment if runtime testing is undertaken.

### Suggested acceptance criteria

- Assigned responder sees only emergencies assigned to their authenticated ID; backend remains authoritative.
- Responder sees lifecycle actions only when current status/assignment permits, with duplicate submission prevention and visible success/error/loading states.
- Existing accept/reject/start/complete APIs and legal transitions remain unchanged; stale or concurrent updates are handled using backend response and refresh.
- List and relevant summaries refresh after successful or conflicting mutations; rejection does not trigger unauthorized follow-up reads after assignment is released.
- Admin behavior remains unchanged; citizen routes remain inaccessible to Admin/responder pages.
- Responsive accessible UI; no sensitive citizen/responder fields are added unnecessarily.
- Admin build and lint pass; add focused tests if practical. Run API build if backend files change. Perform browser/API integration verification when a configured environment is available and report it separately from compile checks.

## Other pending work and known limitations

- Perform F2.2.7 browser verification; prior attempt did not confirm the authenticated Dashboard.
- Verify F2.3.1/F2.2 role, data-scope, and rendering behavior against a configured API/database.
- Dashboard counts currently use only the first 100 responder emergency results.
- Maps do not yet receive live emergency/responder records from the Admin dashboard.
- Socket.IO has no authenticated event subscriptions or application event flow.
- Citizen and mobile frontends, production deployment, and end-to-end test infrastructure are absent.
- API_SPEC, DDD, SAD/SRS contain stale descriptions; update them when their endpoint/schema scope is next changed rather than duplicating their content here.

## Worktree caution

At this audit, the repository has substantial pre-existing modified/untracked API, frontend, milestone, instruction, and Playwright artifact paths. Inspect `git status --short` before editing. Preserve all existing work; do not commit or push without explicit request.
