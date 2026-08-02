# Database Design Document (DDD)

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
| 1.0 | August 2026 | Initial Database Design |

---

# 1. Purpose

This document defines the database architecture for RapidResQ.

It describes the MongoDB collections, relationships, indexes, validation rules, and design principles used throughout the project.

The document serves as the reference for implementing Mongoose models and database operations.

---

# 2. Database Technology

| Item | Technology |
|------|------------|
| Database | MongoDB |
| ODM | Mongoose |
| Database Type | NoSQL (Document Database) |
| Local Development | MongoDB Community Edition |
| Production | MongoDB Atlas |

---

# 3. Database Architecture

RapidResQ uses a document-based database.

Each major module owns one or more MongoDB collections.

```
Users
    │
    │ Reports
    ▼
Incidents
    │
    │ Assigned To
    ▼
Responders
    │
    │ Generates
    ▼
Notifications
```

---

# 4. Collections Overview

| Collection | Purpose |
|------------|---------|
| users | Store registered users |
| incidents | Store emergency incidents |
| responders | Store responder information |
| notifications | Store user notifications |

---

# 5. Collection Design

## users

Stores all registered users.

Fields

| Field | Type | Required |
|------|------|----------|
| _id | ObjectId | Yes |
| fullName | String | Yes |
| email | String | Yes |
| password | String (hashed) | Yes |
| phone | String | Yes |
| role | Enum | Yes |
| profileImage | String | No |
| createdAt | Date | Yes |
| updatedAt | Date | Yes |

Role Values

- Citizen
- Responder
- Admin

---

## incidents

Stores emergency reports.

Fields

| Field | Type | Required |
|------|------|----------|
| _id | ObjectId | Yes |
| title | String | Yes |
| description | String | Yes |
| category | Enum | Yes |
| status | Enum | Yes |
| priority | Enum | Yes |
| latitude | Number | Yes |
| longitude | Number | Yes |
| address | String | Yes |
| images | Array | No |
| reportedBy | ObjectId | Yes |
| assignedResponder | ObjectId | No |
| createdAt | Date | Yes |
| updatedAt | Date | Yes |

Status Values

- Reported
- Assigned
- In Progress
- Resolved
- Closed

Priority

- Low
- Medium
- High
- Critical

Categories

- Fire
- Medical
- Accident
- Crime
- Disaster
- Other

---

## responders

Stores responder profiles.

Fields

| Field | Type | Required |
|------|------|----------|
| _id | ObjectId | Yes |
| userId | ObjectId | Yes |
| department | String | Yes |
| vehicleNumber | String | No |
| availability | Boolean | Yes |
| currentLatitude | Number | No |
| currentLongitude | Number | No |
| lastUpdated | Date | Yes |

---

## notifications

Stores notifications.

Fields

| Field | Type | Required |
|------|------|----------|
| _id | ObjectId | Yes |
| userId | ObjectId | Yes |
| title | String | Yes |
| message | String | Yes |
| isRead | Boolean | Yes |
| createdAt | Date | Yes |

---

# 6. Relationships

User

1

↓

Many

↓

Incidents

---

Responder

1

↓

Many

↓

Assigned Incidents

---

User

1

↓

Many

↓

Notifications

---

# 7. Index Strategy

## users

- email (Unique)
- phone (Unique)

---

## incidents

- status
- priority
- category
- reportedBy
- assignedResponder
- location (Geo Index)

---

## responders

- userId
- availability
- currentLocation (Geo Index)

---

## notifications

- userId
- createdAt

---

# 8. Validation Rules

Email

- Unique
- Valid email format

Password

- Minimum 8 characters
- Stored using bcrypt hash

Coordinates

Latitude

-90 to 90

Longitude

-180 to 180

Phone

- Numeric
- Country code supported

---

# 9. Naming Conventions

Collections

camelCase

Examples

- users
- incidents
- responders

Fields

camelCase

Examples

- fullName
- createdAt
- assignedResponder

---

# 10. Future Database Enhancements

Future collections

- emergencyContacts
- auditLogs
- activityLogs
- chatMessages
- mediaFiles
- analytics
- deviceTokens

---

# 11. Backup Strategy

Development

- Local MongoDB

Production

- MongoDB Atlas Daily Backup

---

# 12. Current Database Version

v0.1.0

Status

Design Complete

Implementation Pending