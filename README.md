# 🚨 RapidResQ

<div align="center">

# Intelligent Emergency Response & Incident Management Platform

A scalable, secure, and modular emergency response platform that enables citizens to report emergencies, responders to manage incidents, and administrators to monitor the entire emergency lifecycle through analytics and real-time operations.

![Version](https://img.shields.io/badge/version-v1.0.0--backend-blue)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![Express](https://img.shields.io/badge/Express-4.x-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

</div>

---

# 📖 Overview

RapidResQ is a modern emergency response platform built to reduce emergency response time through intelligent incident management.

The platform enables:

- 🚨 Citizens to report emergencies
- 🚑 Responders to receive and manage assignments
- 👨‍💼 Administrators to monitor emergencies in real time
- 📊 Analytics for operational insights
- 🔔 Notification and emergency timeline tracking

The backend follows a modular layered architecture and is designed for scalability, maintainability, and production readiness.

---

# ✨ Features

## 🔐 Authentication & Authorization

- User Registration
- User Login
- JWT Authentication
- BCrypt Password Hashing
- Protected Routes
- Role-Based Access Control (Admin, Citizen, Responder)
- Current User Profile

---

## 🚨 Emergency Management

- Create Emergency
- Get Emergency Details
- Update Emergency
- Delete Emergency
- Emergency Status Management
- Priority Management
- Search & Filtering
- Nearby Emergency Search
- CSV Export
- Auto Assign Nearest Responder

---

## 🚑 Responder Management

- Manage Responders
- Update Availability
- Update Live Location
- Find Nearby Responders
- Automatic Assignment

---

## 📜 Emergency Timeline

Automatic timeline generation for every emergency lifecycle.

Supported events:

- Created
- Assigned
- Accepted
- Started
- Completed
- Cancelled
- Rejected

---

## 🔔 Notification System

- Assignment Notifications
- Acceptance Notifications
- Completion Notifications
- Read Notifications
- Mark All as Read

---

## 📊 Dashboard & Analytics

Administrative dashboard provides:

- Total Emergencies
- Emergency Status Statistics
- Category Analytics
- Monthly Reports
- Recent Emergencies
- Responder Statistics
- User Statistics

---

## 📄 Documentation

- Swagger/OpenAPI
- Architecture Documents
- API Specification
- SRS
- PRD
- Database Design

---

# 🏗️ System Architecture

RapidResQ follows a layered architecture.

```text
               Client Applications
        (Web Dashboard / Mobile App)
                    │
                    ▼
             Express REST API
                    │
        ┌───────────┴───────────┐
        │                       │
 Controllers               Middleware
        │
        ▼
 Services (Business Logic)
        │
        ▼
Repositories (Database Layer)
        │
        ▼
      MongoDB
```

---

# 🛠️ Technology Stack

## Backend

- Node.js
- Express.js
- TypeScript

## Database

- MongoDB
- Mongoose

## Authentication

- JWT
- BCrypt

## Validation

- Zod

## Logging

- Pino
- Morgan

## Documentation

- Swagger (OpenAPI)

## Security

- Helmet
- CORS

---

# 📁 Project Structure

```text
rapidresq/

├── apps/
│   └── api/
│       ├── src/
│       │   ├── core/
│       │   ├── middleware/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── dashboard/
│       │   │   ├── emergency/
│       │   │   ├── notifications/
│       │   │   ├── responders/
│       │   │   ├── timeline/
│       │   │   └── users/
│       │   ├── routes/
│       │   └── utils/
│       └── package.json
│
├── docs/
│   ├── api/
│   ├── architecture/
│   ├── database/
│   ├── milestones/
│   ├── prd/
│   ├── srs/
│   └── deployment/
│
├── LICENSE
└── README.md
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/Shankarjamadar18/rapidresq.git
```

---

## Install Dependencies

```bash
npm install
```

---

## Backend Setup

```bash
cd apps/api

npm install

npm run dev
```

---

## Environment Variables

Create `.env`

```env
PORT=5000

NODE_ENV=development

MONGODB_URI=mongodb://localhost:27017/rapidresq

JWT_SECRET=your_secret_key

JWT_EXPIRES_IN=7d
```

---

# 📘 API Documentation

Swagger UI

```
http://localhost:5000/api-docs
```

---

# 📌 Major API Modules

## Authentication

- Register
- Login
- Current User

---

## Emergency

- CRUD Operations
- Status Management
- Auto Assignment
- CSV Export
- Nearby Search

---

## Responders

- CRUD
- Location Updates
- Availability Updates
- Nearby Search

---

## Timeline

- Emergency Timeline
- Event History

---

## Notifications

- Get Notifications
- Mark as Read
- Mark All as Read

---

## Dashboard

- Dashboard Summary
- Analytics

---

# 📊 Backend Progress

| Module | Status |
|---------|--------|
| Authentication | ✅ |
| Emergency Management | ✅ |
| Responders | ✅ |
| Timeline | ✅ |
| Notifications | ✅ |
| Dashboard | ✅ |
| Analytics | ✅ |
| CSV Export | ✅ |
| Swagger Documentation | ✅ |
| Global Error Handling | ✅ |
| Logging | ✅ |

---

# 📚 Documentation

| Document | Location |
|----------|----------|
| PRD | docs/prd/ |
| SRS | docs/srs/ |
| SAD | docs/architecture/ |
| Database Design | docs/database/ |
| API Specification | docs/api/ |
| Milestones | docs/milestones/ |

---

# 🔒 Security

- JWT Authentication
- BCrypt Password Hashing
- Helmet
- CORS
- Input Validation (Zod)
- Protected Routes
- Role-Based Access Control

---

# 🗺️ Roadmap

## Backend

- [x] Authentication
- [x] Emergency Management
- [x] Responders
- [x] Timeline
- [x] Notifications
- [x] Dashboard
- [x] Analytics
- [x] CSV Export
- [x] Swagger Documentation

## Frontend

- [ ] React Admin Dashboard
- [ ] React Native Mobile App
- [ ] Real-Time Socket.IO
- [ ] Google Maps Integration
- [ ] Deployment

---

# 📈 Current Status

**Backend Version**

```
v1.0.0
```

**Backend Status**

> ✅ Feature Complete

Frontend and deployment are the next milestones.

---

# 🤝 Contributing

Contributions, issues, and feature requests are welcome.

Feel free to fork the repository and submit pull requests.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Shankar Jamadar**

Computer Science & Engineering Student

GitHub:
https://github.com/Shankarjamadar18

---

<div align="center">

⭐ If you found this project useful, consider giving it a star.

</div>