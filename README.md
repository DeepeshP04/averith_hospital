# Averith Hospital

<div align="center">

**A full-stack, responsive hospital website with appointment booking and an AI-assisted patient service agent.**

[![React](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22-3c873a?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479a1?logo=mysql&logoColor=white)](https://www.mysql.com/)

</div>

---

## 🏥 Overview

Averith Hospital is a multi-speciality hospital website for discovering departments, doctors, facilities, and health information. It includes:

- 🏠 Professional public-facing homepage
- 🩺 Department and doctor directories
- 👤 Doctor profile pages
- 📅 Manual and AI-assisted appointment booking
- ❌ Appointment lookup and cancellation
- ℹ️ Facilities, insurance, emergency, contact, FAQ, and review information
- 🔐 Admin and doctor authentication
- 📊 Appointment and patient dashboards
- 💬 A MySQL-backed, 30-minute conversational agent session

The AI provider is optional. If it is unavailable or not configured, the backend automatically uses its deterministic fallback workflow.

---

## ✨ Features

| Area | Description |
|---|---|
| Public website | Homepage, About, Specialities, Facilities, Treatments, Patient Information, Contact, and Health Library |
| Doctor directory | Dynamic doctor cards with specialization, qualifications, experience, fees, and profiles |
| Appointment booking | Doctor and date selection, live available-slot lookup, patient details, confirmation, and success state |
| AI appointment agent | Natural conversation, tool calling, MySQL session memory, and secure booking actions |
| General hospital support | Facilities, opening hours, insurance, emergency contact, FAQs, and appointment help |
| Cancellation | Reference and phone verification followed by explicit cancellation confirmation |
| Role dashboards | Protected admin and doctor workflows for managing appointments |
| Safety fallback | Prompt timeout, API failure fallback, backend validation, and slot re-check before booking |

---

## 🧱 Technology Stack

### Frontend

- React 19
- React Router
- Vite 8
- Lucide React icons
- Custom responsive CSS
- Fetch-based API integration

### Backend

- Node.js
- Express
- MySQL 2
- JSON Web Tokens
- bcryptjs
- dotenv
- OpenAI-compatible chat completions API

### Storage

- MySQL for appointments, doctors, patients, availability, and signed agent sessions
- Browser local storage for authentication session data

---

## 🗂️ Project Structure

```text
averith-hospital/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       └── styles/
├── backend/
│   ├── database/
│   │   └── schema.sql
│   ├── scripts/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── services/
├── package.json
└── README.md
```

---

## 🤖 How the AI Agent Works

```mermaid
flowchart TD
    U[User] --> UI[React Assistant UI]
    UI --> API[Express Agent Endpoint]
    API --> SEC[Input, Session, and Rate Validation]
    SEC --> AI{AI Provider Available?}

    AI -->|Yes| LLM[OpenAI-Compatible Model]
    LLM --> TOOLS[Structured Tool Calls]

    AI -->|No / API Failure| FALLBACK[Deterministic State-Machine Fallback]
    FALLBACK --> DB

    TOOLS --> DB[(MySQL)]
    DB --> TOOLS
    TOOLS --> SECURE[Backend Validation and Transaction]
    SECURE --> RES[Verified Response]
    DB --> RES

    RES --> UI
    UI --> U
```

### Agent Responsibilities

1. Understand the user's intent.
2. Search active doctors and available departments.
3. Read verified appointment availability.
4. Collect and validate patient details.
5. Ask for explicit booking or cancellation confirmation.
6. Execute MySQL transactions with final slot checks.
7. Return confirmed appointment or cancellation status.

The model decides how to communicate and what tool to call. The backend remains the authority for validation, permissions, availability, confirmation, and database changes.

### Supported Agent Actions

- Search doctors
- Get available slots
- Create an appointment
- Look up an appointment
- Cancel an appointment
- Answer hospital FAQs
- Explain facilities and visiting information
- Show approved contact and emergency details

---

## 🔐 Security Model

- HMAC-signed conversation session tokens
- 30-minute MySQL conversation expiry
- Agent request rate limiting
- Maximum chat message length
- Backend-controlled tool execution
- Booking and cancellation require explicit confirmation
- Slot availability is rechecked before booking
- Patient phone and appointment reference are matched for cancellation
- JWT authentication for protected admin and doctor endpoints
- Medical diagnosis, emergency, and medical-advice disclaimers

> ⚕️ For urgent or emergency symptoms, users should contact the hospital emergency line or local emergency services directly.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- MySQL 8 or a compatible MySQL server
- A modern browser

### 1. Clone the repository

```powershell
git clone https://github.com/DeepeshP04/averith_hospital.git
cd averith_hospital
```

### 2. Install dependencies

```powershell
npm --prefix frontend install
npm --prefix backend install
```

### 3. Configure MySQL

Create the environment file:

```powershell
Copy-Item backend/.env.example backend/.env
```

Update `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=averith_hospital
FRONTEND_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=8h
NODE_ENV=development
```

### 4. Create the database schema

```powershell
npm --prefix backend run migrate
```

The migration script creates the database, applies `backend/database/schema.sql`, and handles the legacy appointment table migration.

### 5. Configure the optional AI provider

Add these values to `backend/.env`:

```env
AI_API_KEY=your_openai_compatible_api_key
AI_API_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

The assistant works without these values because the deterministic fallback is always available.

### 6. Start the backend

```powershell
npm --prefix backend run dev
```

API: <http://localhost:5000>

Health check: <http://localhost:5000/api/health>

### 7. Start the frontend

```powershell
npm --prefix frontend run dev
```

Frontend: <http://localhost:5173>

---

## 🌱 Demo Data

Create an administrator through the provided script:

```powershell
npm --prefix backend run create-admin -- "Hospital Administrator" admin@example.com "replace-with-a-long-password"
```

---

## 🧪 Available Commands

### Root

```powershell
npm run frontend
npm run frontend:build
npm run backend
```

### Frontend

```powershell
npm --prefix frontend run dev
npm --prefix frontend run build
npm --prefix frontend run preview
```

### Backend

```powershell
npm --prefix backend run dev
npm --prefix backend start
npm --prefix backend run migrate
npm --prefix backend run create-admin -- "Name" "email" "password"
```

---

## 🗺️ Public Routes

| Route | Page |
|---|---|
| `/` | Homepage |
| `/about` | About Averith |
| `/specialities` | Departments and specialties |
| `/doctors` | Doctor directory |
| `/doctors/:id` | Doctor profile |
| `/treatments` | Treatments and procedures |
| `/facilities` | Hospital facilities |
| `/patient-info` | Patient information |
| `/appointment` | Manual or AI-assisted appointment booking |
| `/contact` | Contact and enquiry |
| `/health-tips` | Health library |
| `/privacy` | Privacy policy |
| `/terms` | Terms and conditions |
| `/login` | Staff or patient login |

---

## ⚙️ Environment Variables

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | Backend server port |
| `DB_HOST` | Yes | MySQL host |
| `DB_PORT` | Yes | MySQL port |
| `DB_USER` | Yes | MySQL user |
| `DB_PASSWORD` | Yes | MySQL password |
| `DB_NAME` | Yes | MySQL database name |
| `FRONTEND_ORIGIN` | Yes | Allowed CORS frontend origin |
| `JWT_SECRET` | Yes | JWT and conversation signature secret |
| `JWT_EXPIRES_IN` | No | Authentication token lifetime |
| `AI_API_KEY` | No | OpenAI-compatible provider key |
| `AI_API_URL` | No | OpenAI-compatible API base URL |
| `AI_MODEL` | No | Model used by the agent |

---

## 🛠️ Development Notes

- Never commit `.env` or real API keys.
- Use a strong random `JWT_SECRET`.
- Confirm MySQL credentials before running migrations.
- Keep patient, doctor, and appointment data sourced from MySQL in production.
- Verify real availability and published testimonials with hospital administration before launch.
- The contact form is a frontend demonstration unless a backend delivery integration is added.

---

## 📄 License

This project is private and intended for the Averith Hospital implementation.
