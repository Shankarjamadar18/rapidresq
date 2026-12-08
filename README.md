<div align="center">

# 🚨 RapidResQ

### Intelligent Emergency Response & Incident Management Platform

**A full-stack emergency coordination platform designed to connect citizens, responders, and administrators through structured emergency reporting, responder assignment, and real-time communication.**

<br/>

[![Version](https://img.shields.io/badge/version-0.2.0-blue.svg)](https://github.com/Shankarjamadar18/rapidresq)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-Backend-black?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-black?logo=socket.io)](https://socket.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

<br/>

**📍 Location-aware reporting &nbsp; | &nbsp; ⚡ Real-time coordination &nbsp; | &nbsp; 🛡️ Role-based access**

</div>

---

## 📖 About the Project

Emergencies require quick communication, accurate location information, and effective coordination between people requesting help and those responding.

Traditional reporting processes can be fragmented, making it difficult to track incidents, identify available responders, and coordinate response activities.

**RapidResQ** aims to address these challenges through a centralized emergency response and incident management platform.

The platform provides separate role-based experiences for:

- 👤 **Citizens** — Report emergencies, share incident locations, and track their requests.
- 🚑 **Responders** — Receive assignments and manage emergency response activities.
- 🛡️ **Administrators** — Monitor incidents, manage responders, and coordinate emergency operations.

The project combines a RESTful backend, geospatial data handling, role-based authorization, and Socket.IO communication in a modular full-stack architecture.

---

## 🎯 Project Objectives

- 🚨 Simplify emergency reporting and incident management.
- 📍 Capture accurate geographic locations for reported emergencies.
- 🚑 Improve coordination between administrators and responders.
- ⚡ Provide real-time notifications and status updates.
- 🔄 Maintain a structured emergency lifecycle.
- 📊 Provide administrators with centralized operational visibility.
- 🔐 Protect resources through authentication and role-based authorization.

---

## ✨ Key Features

### 👤 Citizen Module

- Secure registration and login.
- Submit emergency reports with category, description, priority, and location.
- Attach optional image URLs to emergency reports.
- View previously reported emergencies.
- Track emergency status and progress.
- Apply to become an emergency responder.

### 🚑 Responder Module

- Responder application and administrator approval workflow.
- View assigned emergency requests.
- Accept or reject assigned emergencies.
- Start emergency response activities.
- Mark emergencies as completed.
- Maintain responder availability.
- Update geographic location.

### 🛡️ Admin Module

- Centralized emergency management dashboard.
- View emergency records and operational details.
- Filter and paginate emergency records.
- Inspect emergency timelines.
- Manually assign available responders.
- Automatically assign eligible nearby responders.
- Review and approve responder applications.
- Manage responder information and availability.
- View notifications and emergency activity.
- Export emergency records.

### ⚡ Real-time Communication

- Socket.IO-based communication.
- Authenticated socket connections.
- Server-controlled user and administrator rooms.
- Real-time emergency event delivery.
- Notification updates without manually refreshing the page.
- Shared real-time client across the web application.

### 🗺️ Location & Mapping

- Google Maps integration.
- GeoJSON-based geographic location storage.
- Emergency and responder location support.
- Geospatial queries for nearby responder workflows.
- Location update functionality.

> **Note:** Google Maps integration is implemented in the application. Final browser-level validation of map rendering, markers, and live location movement remains pending.

---

## 🔄 Emergency Lifecycle

RapidResQ follows a structured emergency lifecycle to maintain consistency during response operations.

```mermaid
flowchart TD
    A["🚨 Emergency Reported"] --> B["🟡 Pending"]
    B --> C["🚑 Responder Assigned"]
    C --> D["🔵 Accepted"]
    D --> E["🟣 In Progress"]
    E --> F["🟢 Completed"]

    D --> G["❌ Rejected"]
    G --> B

    B --> H["Cancelled"]
    D --> H
    E --> H
```

### Emergency Statuses

| Status | Description |
|---|---|
| `pending` | Emergency reported and awaiting response. |
| `accepted` | Assigned responder has accepted the emergency. |
| `in_progress` | Responder has started handling the emergency. |
| `completed` | Emergency response has been completed. |
| `cancelled` | Emergency has been cancelled. |

The backend enforces lifecycle transitions and assignment rules rather than relying solely on frontend controls.

---

## 🏗️ System Architecture

RapidResQ follows a modular monorepo architecture with a React frontend and a layered Express backend.

```mermaid
flowchart TB
    subgraph CLIENT["Frontend — React + TypeScript"]
        C["👤 Citizen Workspace"]
        R["🚑 Responder Workspace"]
        A["🛡️ Admin Dashboard"]
        UI["Shared UI and API Client"]
        C --> UI
        R --> UI
        A --> UI
    end

    subgraph SERVER["Backend — Node.js + Express"]
        API["REST API — /api/v1"]
        AUTH["Authentication & Authorization"]
        CTRL["Controllers"]
        SVC["Services"]
        REPO["Repositories"]
        API --> AUTH
        AUTH --> CTRL
        CTRL --> SVC
        SVC --> REPO
    end

    DB[("🍃 MongoDB")]
    SOCKET["⚡ Socket.IO"]
    MAP["🗺️ Google Maps"]

    UI <-->|"HTTP / JSON"| API
    UI <-->|"Authenticated Events"| SOCKET
    REPO <--> DB
    UI <--> MAP
```

### Architecture Highlights

- **Frontend:** A single React application supports Admin, Citizen, and Responder workflows.
- **Backend:** Layered architecture separates routes, controllers, services, repositories, and models.
- **Database:** MongoDB stores users, emergencies, timeline events, and notifications.
- **Authentication:** JWT-based authentication with bcrypt password hashing.
- **Authorization:** Backend middleware enforces role and resource access rules.
- **Real-time:** Socket.IO provides authenticated event communication.
- **Geospatial:** MongoDB GeoJSON and geospatial indexes support location-based workflows.

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Routing & State | React Router, Zustand |
| API Communication | Axios, REST API |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| Logging | Pino, Morgan |
| Real-time Communication | Socket.IO |
| Maps | Google Maps, `@vis.gl/react-google-maps` |
| API Documentation | Swagger UI, swagger-jsdoc |
| Geographic Data | GeoJSON, MongoDB 2dsphere indexes |
| Development | npm, tsx |

---

## 📂 Project Structure

```text
rapidresq/
│
├── apps/
│   │
│   ├── api/                       # Backend application
│   │   └── src/
│   │       ├── config/
│   │       ├── core/
│   │       │   └── socket/        # Socket.IO infrastructure
│   │       ├── middleware/
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   ├── users/
│   │       │   ├── emergency/
│   │       │   ├── responders/
│   │       │   ├── dashboard/
│   │       │   ├── notifications/
│   │       │   └── timeline/
│   │       ├── routes/
│   │       ├── utils/
│   │       └── server.ts
│   │
│   └── admin/                     # React web application
│       └── src/
│           ├── api/
│           ├── components/
│           ├── hooks/
│           ├── layouts/
│           ├── pages/
│           ├── routes/
│           ├── stores/
│           └── types/
│
├── docs/
│   ├── prd/
│   ├── srs/
│   ├── architecture/
│   ├── database/
│   ├── api/
│   ├── milestones/
│   └── decisions/
│
├── diagrams/
├── packages/
├── postman/
├── scripts/
│
├── AGENTS.md
├── CHANGELOG.md
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run RapidResQ locally.

### 1️⃣ Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v22 recommended)
- npm
- [MongoDB](https://www.mongodb.com/) (local installation or MongoDB Atlas)
- Git
- Google Maps API key (for map functionality)

### 2️⃣ Clone the Repository

```bash
git clone https://github.com/Shankarjamadar18/rapidresq.git

cd rapidresq
```

### 3️⃣ Install Backend Dependencies

```bash
cd apps/api

npm install
```

### 4️⃣ Configure Backend Environment

Create a `.env` file inside `apps/api/`.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017/rapidresq

JWT_SECRET=replace_with_a_secure_secret
JWT_EXPIRES_IN=7d
```

Use your own secure JWT secret and database connection string.

### 5️⃣ Start the Backend

```bash
npm run dev
```

Backend server:

```text
http://localhost:5000
```

Health endpoint:

```text
GET http://localhost:5000/api/v1/health
```

### 6️⃣ Install Frontend Dependencies

Open another terminal:

```bash
cd rapidresq/apps/admin

npm install
```

### 7️⃣ Configure Frontend Environment

Create a `.env` file inside `apps/admin/`.

```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### 8️⃣ Start the Frontend

```bash
npm run dev
```

The Vite development server will display its local URL in the terminal, normally:

```text
http://localhost:5173
```

🎉 **RapidResQ is now ready for local development!**

---

## 🔐 Authentication & Security

Security is implemented across the API and frontend application.

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization.
- Protected API routes.
- Zod request validation.
- Backend-controlled emergency assignment and lifecycle operations.
- Authenticated Socket.IO connections.
- Server-derived socket room membership.
- Environment-based configuration.
- Helmet and CORS middleware.

> Frontend route guards are used for navigation. Backend authorization remains the actual security boundary.

---

## 📡 API Overview

The backend exposes RESTful endpoints under:

```text
/api/v1
```

Main API modules:

| Module | Responsibility |
|---|---|
| `/auth` | Registration, login, and authentication |
| `/users` | User information and profile operations |
| `/emergency` | Emergency reporting and management |
| `/responders` | Responder management and location |
| `/dashboard` | Dashboard information |
| `/notifications` | Notification management |
| `/timeline` | Emergency activity history |
| `/health` | API health check |

The API uses structured JSON response envelopes and centralized error handling.

Interactive API documentation is provided through the project's Swagger UI configuration.

---

## 🧪 Testing & Verification

The project has undergone automated testing and manual workflow verification.

| Verification | Result |
|---|---|
| Backend integration tests | ✅ 25/25 Passed |
| Frontend tests | ✅ 26/26 Passed |
| Backend TypeScript build | ✅ Passed |
| Backend lint | ✅ Passed |
| Frontend production build | ✅ Passed |
| Frontend lint | ✅ Passed |
| Git diff check | ✅ Passed |
| Citizen emergency reporting workflow | ✅ Browser verified |
| Admin emergency management workflow | ✅ Browser verified |
| Manual responder assignment | ✅ Browser verified |
| Responder lifecycle workflow | ✅ Browser verified |
| Real-time notification delivery | ✅ Browser verified |
| Google Maps browser verification | ⏳ Pending |

**Total automated tests: 51 passed.**

These results reflect the current development verification checkpoint, not a production certification or performance benchmark.

---

## 🛣️ Development Roadmap

RapidResQ is being developed incrementally, with a focus on functional workflows, reliability, and maintainable architecture.

| Area | Status |
|---|---|
| Backend foundation | ✅ Completed |
| Authentication and user management | ✅ Implemented |
| Emergency management | ✅ Implemented |
| Admin dashboard | ✅ Implemented |
| Responder workflows | ✅ Implemented |
| Citizen workflows | ✅ Implemented |
| Socket.IO integration | ✅ Implemented |
| Real-time notifications | ✅ Browser verified |
| Google Maps integration | 🟡 Implemented; browser verification pending |
| Additional security hardening | 🔄 Planned |
| Expanded automated testing | 🔄 Planned |
| Deployment and CI/CD | 🔄 Planned |

---

## ⚠️ Current Limitations

RapidResQ is an actively developed project and is not yet presented as a production-ready emergency dispatch service.

Current limitations include:

- Google Maps browser-level behavior still requires verification.
- Production deployment and CI/CD are not configured.
- Rate limiting and additional abuse protection need implementation.
- JWT refresh and revocation mechanisms are not implemented.
- Automated end-to-end browser test coverage can be expanded.
- Multi-instance Socket.IO scaling and durable event delivery are not implemented.

The project is intended as a software engineering and academic portfolio project, not a replacement for official emergency services.

---

## 🔮 Future Enhancements

Potential future improvements include:

- 📱 Dedicated mobile applications.
- 🗺️ Enhanced live responder tracking and map interactions.
- 🔔 More advanced notification delivery.
- 📊 Operational analytics and response-time reporting.
- 🔒 Additional security hardening and session management.
- 🧪 Expanded end-to-end testing.
- ☁️ Cloud deployment and CI/CD automation.
- 📈 Performance and scalability improvements.

---

## 📚 Documentation

The repository includes dedicated documentation for understanding and maintaining the project.

| Document | Description |
|---|---|
| `docs/prd/` | Product requirements |
| `docs/srs/` | Software requirements |
| `docs/architecture/` | System architecture and design |
| `docs/database/` | Database documentation |
| `docs/api/` | API documentation |
| `docs/milestones/` | Development milestones |
| `docs/decisions/` | Architecture decision records |
| `CHANGELOG.md` | Version history |

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request.

Please keep changes consistent with the established architecture and project conventions.

---

## 📄 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

<div align="center">

### 🚨 Building Better Emergency Coordination Through Technology

**RapidResQ — Report. Respond. Resolve.**

<br/>

⭐ If you find this project interesting, consider giving the repository a star!

**Developed with ❤️ using React, Node.js, TypeScript, and MongoDB.**

</div>