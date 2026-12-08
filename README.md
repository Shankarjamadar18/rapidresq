# RapidResQ — Intelligent Emergency Response & Incident Management Platform

RapidResQ is a full-stack emergency response and incident management platform for citizens, responders, and administrators. It provides emergency reporting, responder assignment, lifecycle tracking, realtime updates, notifications, and operational visibility.

## Problem Statement

Emergency reporting and coordination can be fragmented, slow, and location-inaccurate. RapidResQ centralizes emergency reporting, responder assignment, status tracking, and operational visibility in one web platform.

## Objectives

- Enable citizens to report emergencies with location data.
- Enable admins to triage, assign, and monitor emergencies.
- Enable responders to accept, start, and complete assigned emergencies.
- Preserve emergency history, timelines, and notifications.
- Provide realtime operational updates through Socket.IO.
- Display emergency and responder locations on Google Maps.

## Key Features

### Citizen
- Registration and login.
- Emergency reporting with category, description, priority, and GeoJSON location.
- Emergency history and details.
- Realtime status updates.

### Admin
- Dashboard with emergency and responder summaries.
- Emergency list, details, status updates, and timeline.
- Manual and automatic responder assignment.
- Responder application review and approval.
- Responder availability management.
- Notifications and export.
- Google Maps with emergency and responder markers.

### Responder
- Assigned emergency list.
- Accept, reject, start, and complete emergencies.
- Availability and location update.
- Realtime assignment updates.

## Technology Stack

- Monorepo
- Backend: Node.js, Express, TypeScript
- Frontend: React, TypeScript, Vite
- Database: MongoDB, Mongoose
- Authentication: JWT, bcrypt
- Validation: Zod
- Logging: Pino
- Realtime: Socket.IO
- Maps: Google Maps via `@vis.gl/react-google-maps`
- API prefix: `/api/v1`

## Architecture Overview

Backend uses layered modules: routes, controllers, services, repositories, models, validation, and types. Frontend is a React/Vite SPA with protected routes for Admin, Responder, and Citizen workspaces. MongoDB stores users, emergencies, notifications, and timeline events. Socket.IO delivers authenticated realtime events through server-derived rooms.

## Emergency Lifecycle

`pending -> accepted -> in_progress -> completed`

Emergencies may also be `cancelled`. Assignment, rejection, completion, and cancellation update responder availability according to backend lifecycle rules.

## Realtime and Notifications

Socket.IO authenticates clients with JWT and uses server-derived user/admin rooms. Emergency lifecycle events and responder location updates are delivered to authorized clients. Notifications are persisted in MongoDB and delivered through Socket.IO without exposing other users' data.

## Google Maps Integration

The Admin dashboard uses `@vis.gl/react-google-maps` to display emergency and responder markers from existing API data. Marker details and filters are implemented. Live browser verification of all map interactions remains pending.

## Project Structure

```text
apps/
  api/       Express + TypeScript backend
  admin/     React + Vite frontend SPA
docs/        Project documentation and milestones
```

## Installation and Development

Backend:

```bash
cd apps/api
npm install
npm run dev
```

Frontend:

```bash
cd apps/admin
npm install
npm run dev
```

Default URLs:
- Frontend: `http://localhost:5173`
- API: `http://localhost:5000`

## Environment Variables

Required variable names only:

Backend:
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `NODE_ENV`

Frontend:
- `VITE_API_BASE_URL`
- `VITE_GOOGLE_MAPS_API_KEY`

## API Overview

All endpoints use the `/api/v1` prefix. Major modules include auth, emergency, responders, dashboard, notifications, and timeline. Authentication uses JWT bearer tokens. Backend authorization is authoritative.

## Automated Testing

Backend:
- `npm run test:integration` — 25 passing integration/security tests against an isolated MongoDB database.
- `npm run build` — TypeScript production build.
- `npm run lint` — ESLint flat configuration.

Frontend:
- `npm run test` — 26 passing Vitest tests.
- `npm run build` — TypeScript + Vite production build.
- `npm run lint` — Oxlint.

## Current Limitations

- Browser end-to-end verification is incomplete.
- Google Maps interactions are not fully browser-verified.
- No mobile application.
- No production deployment configuration.
- No rate limiting or abuse protection yet.
- Notification UI behavior needs browser verification.
- Some Admin component-level tests are deferred due to component coupling.

## Future Improvements

- Browser E2E verification.
- Additional frontend component tests.
- Deployment and CI/CD configuration.
- Rate limiting and production hardening.
- Notification UI enhancements.
- Advanced map interactions.
