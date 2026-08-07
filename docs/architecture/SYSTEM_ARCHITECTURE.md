# System Architecture

## Overview

RapidResQ follows a modular layered architecture that separates routing, business logic, data access, and persistence.

```
                Client
                   │
                   ▼
          Express REST API
                   │
            Authentication
                   │
             Route Layer
                   │
          Controller Layer
                   │
            Service Layer
                   │
         Repository Layer
                   │
              MongoDB
```

---

## Layers

### Route Layer

Responsible for:

- API endpoints
- Middleware
- Validation
- Authentication

---

### Controller Layer

Responsible for:

- Receiving HTTP requests
- Calling services
- Returning responses

---

### Service Layer

Responsible for:

- Business logic
- Notifications
- Timeline updates
- Auto assignment
- Dashboard calculations

---

### Repository Layer

Responsible for:

- MongoDB queries
- CRUD operations
- Aggregation pipelines
- Geospatial queries

---

### Database

MongoDB stores:

- Users
- Emergencies
- Notifications
- Timelines

---

## Security

- JWT Authentication
- BCrypt Password Hashing
- Helmet
- CORS
- Zod Validation

---

## Documentation

- Swagger
- API Specification
- SRS
- PRD