# System Architecture Document (SAD)

---

# RapidResQ

**Intelligent Emergency Response & Incident Management Platform**

Version: 1.0

Status: Active

Author: Shankar Jamadar

---

# Revision History

| Version | Date | Description |
|----------|------|-------------|
| 1.0 | August 2026 | Initial Architecture |

---

# 1. Purpose

This document describes the overall architecture of RapidResQ.

It explains how different software components interact to provide a scalable, secure, and maintainable emergency response platform.

---

# 2. Architecture Goals

The architecture is designed to achieve:

- Scalability
- Maintainability
- Security
- Reliability
- Performance
- Modular Development
- Real-Time Communication

---

# 3. Technology Stack

## Frontend

- React Native
- TypeScript

---

## Backend

- Node.js
- Express.js
- TypeScript

---

## Database

- MongoDB
- Mongoose

---

## Authentication

- JWT
- bcrypt

---

## Real-Time

- Socket.IO

---

## Maps

- Google Maps API / Mapbox

---

## Logging

- Pino

---

## Validation

- Zod

---

# 4. High-Level Architecture

```
                    Citizen App
                          │
                          │
                   HTTPS Requests
                          │
                          ▼
                 Express REST API
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
 Authentication     Incident Service   Notification
          │               │               │
          └───────────────┼───────────────┘
                          │
                          ▼
                     MongoDB Database
                          │
                          ▼
                  Socket.IO Server
                          │
                          ▼
                  Emergency Responders
```

---

# 5. System Components

## Mobile Application

Responsibilities

- User Authentication
- Report Incidents
- Live Maps
- Track Incident Status
- Notifications

---

## Backend API

Responsibilities

- Business Logic
- Authentication
- Authorization
- Validation
- Database Operations

---

## Database

Responsibilities

- Store Users
- Store Incidents
- Store Responders
- Store Notifications

---

## Real-Time Layer

Responsibilities

- Live Incident Updates
- Responder Tracking
- Notifications

---

# 6. Backend Architecture

The backend follows a layered architecture.

```
Presentation Layer

↓

Routes

↓

Controllers

↓

Services

↓

Repositories

↓

MongoDB
```

Each layer has a single responsibility.

---

# 7. Backend Folder Structure

```
apps/api/src
│
├── app.ts
├── server.ts
│
├── core
│   ├── config
│   ├── database
│   ├── errors
│   ├── logger
│   └── constants
│
├── middleware
│
├── modules
│   ├── auth
│   ├── users
│   ├── incidents
│   ├── responders
│   └── notifications
│
├── routes
│
├── sockets
│
├── utils
│
└── types
```

---

# 8. Database Architecture

Collections

- users
- incidents
- responders
- notifications

Relationships

User

↓

Reports

↓

Incident

↓

Assigned To

↓

Responder

---

# 9. Request Flow

```
Client

↓

Express Router

↓

Controller

↓

Validation

↓

Service

↓

Repository

↓

MongoDB

↓

JSON Response
```

---

# 10. Authentication Flow

```
Login

↓

Validate Credentials

↓

Generate JWT

↓

Return Access Token

↓

Protected Routes

↓

JWT Verification

↓

Authorized Request
```

---

# 11. Real-Time Communication

Socket.IO will be used for:

- Incident Updates
- Live Location
- Emergency Alerts
- Dashboard Updates

---

# 12. Security Architecture

Security mechanisms include:

- JWT Authentication
- Password Hashing
- Helmet
- CORS
- Input Validation
- Role-Based Access Control
- Environment Variable Validation

Future Enhancements

- Rate Limiting
- Refresh Tokens
- MFA

---

# 13. Deployment Architecture

Development

Developer

↓

Express Server

↓

MongoDB Local

Production

Users

↓

Load Balancer

↓

Express API

↓

MongoDB Atlas

↓

Socket.IO

---

# 14. Scalability Considerations

RapidResQ is designed to support:

- Horizontal scaling
- Cloud deployment
- Stateless APIs
- Load balancing
- Independent mobile clients

Future support includes:

- Redis
- Kubernetes
- Docker
- Microservices

---

# 15. Architecture Decisions

| ID | Decision |
|----|----------|
| ADR-001 | Node.js + Express Backend |
| ADR-002 | MongoDB Database |
| ADR-003 | React Native Mobile App |
| ADR-004 | JWT Authentication |
| ADR-005 | Socket.IO Real-Time Updates |
| ADR-006 | Layered Backend Architecture |

---

# 16. Current Project Status

Current Version

v0.1.0

Current Sprint

Sprint 1

Current Milestone

Backend Foundation

Architecture Status

In Development