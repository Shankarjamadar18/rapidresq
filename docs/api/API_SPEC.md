# API Specification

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
| 1.0 | August 2026 | Initial API Specification |

---

# 1. Introduction

This document defines the REST API endpoints for RapidResQ.

The API follows RESTful principles and communicates using JSON over HTTPS.

Base URL (Development)

```
http://localhost:5000/api/v1
```

---

# 2. API Standards

## Request Format

```json
{
    "key": "value"
}
```

---

## Success Response

```json
{
    "success": true,
    "message": "Operation successful",
    "data": {}
}
```

---

## Error Response

```json
{
    "success": false,
    "message": "Validation failed",
    "errors": []
}
```

---

# 3. Authentication

Most endpoints require JWT authentication.

Authorization Header

```
Authorization: Bearer <JWT_TOKEN>
```

---

# 4. Health Module

## Health Check

### Endpoint

```
GET /health
```

### Description

Checks whether the backend server is running.

### Authentication

Not Required

### Request Body

None

### Success Response

```json
{
    "success": true,
    "message": "RapidResQ API is running 🚀",
    "version": "1.0.0",
    "timestamp": "2026-08-02T13:35:36.826Z"
}
```

### Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |

---

# 5. Authentication Module

## Register User

Endpoint

```
POST /auth/register
```

Status

🚧 Planned

---

## Login

Endpoint

```
POST /auth/login
```

Status

🚧 Planned

---

## Get Profile

Endpoint

```
GET /users/profile
```

Authentication

Required

Status

🚧 Planned

---

# 6. Incident Module

## Create Incident

```
POST /incidents
```

Status

🚧 Planned

---

## Get All Incidents

```
GET /incidents
```

Status

🚧 Planned

---

## Get Incident by ID

```
GET /incidents/{id}
```

Status

🚧 Planned

---

## Update Incident

```
PATCH /incidents/{id}
```

Status

🚧 Planned

---

## Delete Incident

```
DELETE /incidents/{id}
```

Status

🚧 Planned

---

# 7. Responder Module

## Get Responders

```
GET /responders
```

Status

🚧 Planned

---

## Assign Responder

```
PATCH /responders/{id}/assign
```

Status

🚧 Planned

---

## Update Live Location

```
PATCH /responders/location
```

Status

🚧 Planned

---

# 8. Notification Module

## Get Notifications

```
GET /notifications
```

Status

🚧 Planned

---

## Mark Notification Read

```
PATCH /notifications/{id}
```

Status

🚧 Planned

---

# 9. Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Validation Error |
| 500 | Internal Server Error |

---

# 10. API Versioning

Current Version

```
v1
```

Example

```
/api/v1/incidents
```

Future versions

```
/api/v2/...
```

---

# 11. Future Enhancements

- Swagger UI
- OpenAPI 3.1
- API Rate Limiting
- API Documentation Website
- API Analytics

---

# Current API Status

| Module | Status |
|---------|--------|
| Health | ✅ Implemented |
| Authentication | 🚧 Planned |
| Users | 🚧 Planned |
| Incidents | 🚧 Planned |
| Responders | 🚧 Planned |
| Notifications | 🚧 Planned |

# Authentication APIs

---

## Register User

POST /api/v1/auth/register

### Request

```json
{
  "fullName": "Shankar Jamadar",
  "email": "shankar@example.com",
  "phone": "9876543210",
  "password": "mypassword123"
}
```

### Success

201 Created

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "...",
    "user": {}
  }
}
```

---

## Login

POST /api/v1/auth/login

### Request

```json
{
  "email": "shankar@example.com",
  "password": "mypassword123"
}
```

### Success

200 OK

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "...",
    "user": {}
  }
}
```

---

## Get Current User

GET /api/v1/auth/me

### Header

Authorization

```
Bearer <JWT_TOKEN>
```

### Success

200 OK

```json
{
  "success": true,
  "data": {
    "id": "...",
    "email": "...",
    "role": "citizen"
  }
}
```

### Errors

401 Unauthorized

```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

403 Forbidden

```json
{
  "success": false,
  "message": "Forbidden"
}
```