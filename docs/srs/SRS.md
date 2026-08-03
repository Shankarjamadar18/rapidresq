# Software Requirements Specification (SRS)

---

# RapidResQ

**Intelligent Emergency Response & Incident Management Platform**

Version: 1.0

Document Status: Active

Project Type: Full Stack Software Engineering Project

Author: Shankar Jamadar

---

# Revision History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | August 2026 | Shankar Jamadar | Initial SRS |

---

# Table of Contents

1. Introduction
2. Overall Description
3. Functional Requirements
4. Non-Functional Requirements
5. User Roles
6. System Features
7. External Interfaces
8. Assumptions & Constraints
9. Acceptance Criteria

---

# 1. Introduction

## 1.1 Purpose

This document defines the functional and non-functional requirements for RapidResQ.

It serves as the primary reference for developers, testers, reviewers, and future contributors throughout the software development lifecycle.

---

## 1.2 Scope

RapidResQ is a full-stack emergency response platform that enables:

- Citizens to report emergencies.
- Emergency responders to manage incidents.
- Administrators to monitor and coordinate operations.

The system supports real-time communication, geolocation, incident tracking, and analytics.

---

## 1.3 Intended Audience

- Developers
- Test Engineers
- Project Reviewers
- Future Contributors
- Placement Interviewers

---

# 2. Overall Description

## Product Perspective

RapidResQ consists of:

- Mobile Application (React Native)
- Backend API (Node.js + Express)
- MongoDB Database
- Real-Time Communication (Socket.IO)
- Maps Integration (Mapbox / Google Maps)

---

## Product Goals

- Reduce emergency response time.
- Improve location accuracy.
- Improve coordination between responders.
- Provide live incident visibility.
- Maintain historical records.

---

# 3. Functional Requirements

## Authentication

FR-001

Users shall register using email and password.

---

FR-002

Users shall securely log in.

---

FR-003

Users shall receive JWT authentication tokens.

---

FR-004

Role-based access control shall be enforced.

---

## Incident Management

FR-101

Citizens shall report emergency incidents.

---

FR-102

The system shall capture GPS coordinates.

---

FR-103

Citizens may upload incident images.

---

FR-104

Users may track incident status.

---

FR-105

Responders shall accept incidents.

---

FR-106

Responders shall update incident status.

---

FR-107

Administrators shall assign responders.

---

FR-108

Administrators shall close incidents.

---

## Maps

FR-201

Display incident locations.

---

FR-202

Display responder locations.

---

FR-203

Provide navigation support.

---

FR-204

Display incident heatmaps.

---

## Notifications

FR-301

Users receive incident updates.

---

FR-302

Responders receive nearby incidents.

---

FR-303

Administrators receive critical alerts.

---

## Dashboard

FR-401

Display total incidents.

---

FR-402

Display active responders.

---

FR-403

Generate reports.

---

FR-404

Display analytics.

---

# 4. Non-Functional Requirements

## Performance

API response time:

Less than 500 ms.

---

## Scalability

Support thousands of concurrent users.

---

## Availability

99.9% uptime.

---

## Security

- JWT Authentication
- Password Hashing (bcrypt)
- Helmet Security
- Input Validation
- CORS
- Rate Limiting (future)

---

## Reliability

No data loss during unexpected shutdown.

---

## Maintainability

Modular architecture.

Reusable services.

Comprehensive documentation.

---

# 5. User Roles

## Citizen

Permissions

- Register
- Login
- Report Incident
- Upload Images
- Track Incident

---

## Emergency Responder

Permissions

- Login
- Accept Incident
- Update Incident
- Navigate to Incident

---

## Administrator

Permissions

- Manage Users
- Assign Responders
- Manage Incidents
- Analytics
- Reports

---

# 6. System Features

- Authentication
- Incident Reporting
- Live Maps
- Real-Time Tracking
- Notifications
- Dashboard
- Analytics
- User Management

---

# 7. External Interfaces

## Maps

- Google Maps API or Mapbox

---

## Database

- MongoDB

---

## Backend

- REST API

---

## Real-Time

- Socket.IO

---

## Mobile

- React Native

---

# 8. Assumptions

- Internet connection available.
- GPS enabled.
- Emergency responders use smartphones.
- MongoDB server is available.
- Maps API key is configured.

---

# 9. Constraints

- Free-tier cloud services during development.
- Open-source technology stack.
- Mobile-first design.
- Cross-platform support.

---

# 10. Acceptance Criteria

The system shall be considered complete when:

- User authentication works.
- Incident reporting works.
- Live maps display incidents.
- Responders receive updates in real time.
- Admin dashboard functions correctly.
- APIs are documented.
- System passes testing.