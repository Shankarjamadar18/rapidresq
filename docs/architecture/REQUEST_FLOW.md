# Request Flow

## Example

Citizen creates emergency.

```
Client
   │
POST /api/v1/emergency
   │
   ▼
Route
   │
authenticate()
validate()
   │
   ▼
Controller
   │
   ▼
Service
   │
 ├── Save Emergency
 ├── Create Timeline
 ├── Auto Assign Responder
 ├── Create Notification
   │
   ▼
Repository
   │
MongoDB
   │
   ▼
JSON Response
```

---

## Auto Assignment Flow

```
Emergency

↓

Find Nearby Responders

↓

Available?

↓

Assign Responder

↓

Create Timeline

↓

Create Notification

↓

Return Response
```

---

## Dashboard Flow

```
Dashboard Request

↓

Aggregation Queries

↓

Emergency Counts

↓

Responder Counts

↓

Analytics

↓

Return Dashboard
```