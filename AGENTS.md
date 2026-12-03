# RapidResQ — Project Instructions for Codex

## 1. Project Identity

RapidResQ is an Intelligent Emergency Response and Incident Management Platform.

This is a long-term, portfolio-quality software engineering project. Prioritize maintainability, reliability, security, scalability and professional engineering practices.

## 2. Locked Technology Stack

Do not change the established architecture.

- Monorepo structure
- Backend: Node.js, Express and TypeScript
- Frontend: React, TypeScript and Vite
- Database: MongoDB and Mongoose
- Authentication: JWT and bcrypt
- Validation: Zod
- Logging: Pino
- Real-time communication: Socket.IO
- Maps: Google Maps with @vis.gl/react-google-maps
- API prefix: /api/v1

Do not replace existing technologies or introduce alternative frameworks without explicit approval.

## 3. Critical Development Rules

- Inspect actual source code before making changes.
- Read relevant existing documentation and Git history when necessary.
- Never assume documentation accurately reflects the implementation.
- Do not rewrite working code unnecessarily.
- Do not introduce unnecessary dependencies.
- Never use `any`, `@ts-ignore` or `@ts-nocheck` to hide TypeScript errors.
- Preserve existing functionality and API contracts.
- Follow existing module structure, naming conventions and coding patterns.
- Never delete or overwrite user work without permission.

## 4. Development Workflow

For each assigned ticket:

1. Understand the requirement and acceptance criteria.
2. Inspect only the relevant source files and dependencies.
3. Identify the implementation approach.
4. Implement the requested functionality.
5. Run relevant builds, lint checks and tests.
6. Fix issues introduced by the changes.
7. Update relevant documentation.
8. Report modified files, implementation details, test results and remaining limitations.

Do not create unnecessary planning or audit stages for straightforward tickets.

Do not automatically commit changes.

## 5. Backend Standards

- Maintain clear separation between routes, controllers, services, repositories, models, validation and types.
- Validate incoming data using Zod.
- Enforce authentication and role-based authorization on protected endpoints.
- Handle database errors and asynchronous operations safely.
- Preserve emergency lifecycle and responder availability consistency.
- Protect against duplicate requests and concurrent assignment conflicts.
- Never expose sensitive user information in API responses.

## 6. Frontend Standards

- Use TypeScript and existing shared API clients.
- Follow existing component, hook, type and CSS organization.
- Handle loading, empty, success and error states.
- Prevent duplicate submissions.
- Handle stale requests and refresh relevant data after mutations.
- Respect role-based access and emergency lifecycle rules.
- Keep the interface responsive and accessible.

## 7. Testing Requirements

Never claim a feature is complete merely because its code compiles.

Distinguish clearly between:
- Code inspection
- Build and lint verification
- Unit testing
- API integration testing
- Database verification
- Browser runtime testing

Report PASS, FAIL, BLOCKED or NOT TESTED accurately.

Never invent test results.

Do not use real user data for destructive testing. Use isolated test records and clean up only records created for the test.

## 8. Documentation

Keep relevant project documentation updated.

Important documentation includes:
- PRD
- SRS
- SAD
- DDD
- API specifications
- Architecture decisions
- Database documentation
- Milestone tracking
- README

Do not create duplicate documents unnecessarily.

## 9. Git Safety

- Inspect `git status` before modifying files.
- Preserve all pre-existing modified and untracked files.
- Never run destructive Git commands without explicit permission.
- Never reset, clean, discard or overwrite existing user changes.
- Do not commit unless explicitly requested.
- Do not push changes unless explicitly requested.

## 10. Communication

The developer is learning full-stack software engineering.

- Explain important technical decisions simply.
- Give exact terminal commands when needed.
- Keep progress reports concise.
- Clearly identify blockers and prerequisites.
- Do not claim success without evidence.
- Work on one ticket at a time.
- Do not move to the next milestone without reporting the current milestone's actual status.

## 11. Scope Control

Implement only the requested ticket and its necessary dependencies.

Do not make unrelated refactors, architecture changes or broad improvements.

If a requirement conflicts with the locked architecture or existing functionality, explain the conflict before proceeding.

## 12. Project Knowledge & Continuity

- Read `docs/PROJECT_CONTEXT.md`, `docs/PROJECT_STATUS.md`, and `docs/NEXT_STEPS.md` before starting project work.
- Consult `docs/DEVELOPMENT_LOG.md` and `docs/DECISION_LOG.md` when project history or prior decisions matter.
- Inspect actual source code before making implementation decisions; documentation can be stale.
- Update project documentation after each significant ticket.
- Never describe functionality as working or complete without appropriate verification evidence.
- Preserve the established architecture and all development constraints above.
