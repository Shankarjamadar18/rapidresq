# Changelog

All notable changes to RapidResQ Backend will be documented in this file.

---

# v1.0.0 Backend

Release Date: August 2026

## Added

- JWT Authentication
- Role Based Authorization
- User Management
- Emergency CRUD
- Emergency Status Management
- Auto Responder Assignment
- Responder Management
- Timeline Module
- Notification Module
- Dashboard
- Analytics
- CSV Export
- Swagger Documentation
- Global Error Handling
- Pino Logging
- MongoDB Integration
- Zod Validation

## Fixed

- Notification persistence
- Emergency export pagination
- Async controller error handling
- Auto assignment bugs
- Repository filtering issues

## Documentation

- Professional README
- API Documentation
- Architecture Documents
- Project Milestones
## v0.2.0 - RapidResQ Full-Stack Emergency Coordination

### Added
- Citizen registration, login, emergency reporting, history, and details.
- Admin dashboard, emergency management, manual/auto responder assignment, responder review, notifications, timeline, and export.
- Responder workspace with assigned emergency lifecycle actions.
- Socket.IO authentication, typed emergency events, and frontend subscriptions.
- Responder location updates and Admin map synchronization.
- Google Maps integration with emergency and responder markers.
- Automated backend integration/security tests.
- Frontend Vitest test foundation and focused workflow tests.
- ESLint 9 flat configuration for the API.

### Verified
- Backend integration tests: 25/25.
- Frontend tests: 26/26.
- API and Admin production builds pass.
- API and Admin lint pass.
- Manual browser verification of core emergency lifecycle across Citizen, Admin, and Responder.

### Pending
- Browser E2E automation.
- Full map interaction browser verification.
- Notification UI browser verification.
- Production deployment and CI/CD configuration.
