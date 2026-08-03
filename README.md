# 🚨 RapidResQ

> **Intelligent Emergency Response & Incident Management Platform**

RapidResQ is a full-stack emergency response platform designed to help citizens report emergencies quickly and enable emergency responders to manage incidents efficiently through real-time location tracking, maps, and live communication.

---

## 📖 Project Overview

RapidResQ aims to reduce emergency response time by providing:

- 📍 Real-time incident reporting
- 🗺️ Interactive maps
- 🚑 Emergency responder management
- 🔔 Live notifications
- 📊 Admin analytics dashboard
- 🔒 Secure authentication & role-based access

---

## ✨ Features

### Current Features (v0.1.0)

- ✅ Monorepo project structure
- ✅ Express.js backend
- ✅ TypeScript configuration
- ✅ Environment validation
- ✅ MongoDB integration
- ✅ Pino logger
- ✅ Health Check API
- ✅ Professional documentation

### Planned Features

- 🔐 User Authentication
- 🚨 Incident Reporting
- 📍 Live Maps
- 📡 Socket.IO Real-Time Updates
- 👮 Emergency Responder Dashboard
- 📊 Admin Dashboard
- 📈 Analytics & Reports
- 🔔 Push Notifications

---

## 🛠️ Tech Stack

### Frontend

- React Native
- TypeScript

### Backend

- Node.js
- Express.js
- TypeScript

### Database

- MongoDB
- Mongoose

### Real-Time

- Socket.IO

### Authentication

- JWT
- bcrypt

### Validation

- Zod

### Logging

- Pino

### Maps

- Google Maps API / Mapbox

---

## 📂 Project Structure

```text
rapidresq/
│
├── apps/
│   ├── api/
│   └── mobile/
│
├── packages/
│
├── docs/
│   ├── api/
│   ├── architecture/
│   ├── database/
│   ├── deployment/
│   ├── diagrams/
│   ├── milestones/
│   ├── prd/
│   ├── srs/
│   └── decisions/
│
├── README.md
├── LICENSE
└── package.json
```

---

## 🏗️ Documentation

| Document | Location |
|----------|----------|
| Product Requirements Document | `docs/prd/PRD.md` |
| Software Requirements Specification | `docs/srs/SRS.md` |
| System Architecture Document | `docs/architecture/SAD.md` |
| Database Design Document | `docs/database/DDD.md` |
| API Specification | `docs/api/API_SPEC.md` |
| Milestones | `docs/milestones/` |

---

## 🚀 Getting Started

### Clone Repository

```bash
git clone https://github.com/Shankarjamadar18/rapidresq.git
```

### Install Dependencies

```bash
npm install
```

### Start Backend

```bash
cd apps/api
npm install
npm run dev
```

Backend will run at:

```text
http://localhost:5000
```

Health Check:

```text
GET /api/v1/health
```

---

## 📅 Roadmap

### Version 0.1.0

- Backend Foundation
- Documentation
- MongoDB Integration

### Version 0.2.0

- Authentication
- JWT
- Role-Based Access Control

### Version 0.3.0

- Incident Management

### Version 0.4.0

- Maps Integration

### Version 0.5.0

- Real-Time Communication

### Version 1.0.0

- Production Release

---

## 📜 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Shankar Jamadar**

GitHub: https://github.com/Shankarjamadar18

---

## ⭐ Project Status

**Current Version:** `v0.1.0`

**Status:** 🚧 Under Active Development






# RapidResQ

RapidResQ is an Intelligent Emergency Response & Incident Management Platform designed to connect citizens, responders, hospitals, police, and disaster management authorities through a secure real-time system.

---

## Current Version

**v0.2.0**

---

## Tech Stack

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

### Security
- JWT Authentication
- BCrypt Password Hashing
- Helmet
- CORS

### Validation
- Zod

### Logging
- Pino
- Morgan

---

## Project Structure

```
apps/
 └── api/
      ├── src/
      │    ├── core/
      │    ├── middleware/
      │    ├── modules/
      │    │      ├── auth/
      │    │      ├── users/
      │    │      ├── emergency/
      │    │      ├── responders/
      │    │      ├── services/
      │    │      └── notifications/
      │    ├── routes/
      │    └── utils/
      └── package.json
```

---

## Features Completed

### Backend Foundation

- Express Server
- MongoDB Connection
- Environment Validation
- Logger
- Health Check API
- Modular Architecture

### Authentication

- User Registration
- User Login
- BCrypt Password Hashing
- JWT Authentication
- Protected Routes
- Role Based Authorization
- Profile Endpoint

---

## Available APIs

| Method | Endpoint |
|----------|----------------------|
| GET | /api/v1/health |
| POST | /api/v1/auth/register |
| POST | /api/v1/auth/login |
| GET | /api/v1/auth/me |

---

## Documentation

```
docs/
```

contains

- PRD
- SRS
- SAD
- DDD
- API Specification
- Milestones

---

## Current Progress

Backend Foundation ✅

Authentication Module ✅

Emergency Module ⏳

Responder Module ⏳

Real-time Socket.IO ⏳

Maps Integration ⏳

Deployment ⏳

---

## Version

Current Tag

```
v0.2.0
```