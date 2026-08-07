# Database Design

RapidResQ uses MongoDB with Mongoose ODM.

---

## Collections

### users

Stores:

- Citizens
- Responders
- Admins

---

### emergencies

Stores:

- Title
- Description
- Category
- Priority
- Status
- Location
- Reporter
- Assigned Responder

---

### timelines

Stores lifecycle events.

Example:

- Created
- Assigned
- Accepted
- Started
- Completed

---

### notifications

Stores user notifications.

Example:

- Emergency Assigned
- Emergency Accepted
- Emergency Completed

---

## Relationships

```
User
 │
 ├────────────┐
 │            │
 ▼            ▼
Emergency   Notification
 │
 ▼
Timeline
```

---

## Geospatial Index

Emergency

```
location
```

Responder

```
location
```

Used for:

- Nearby Search
- Auto Assignment