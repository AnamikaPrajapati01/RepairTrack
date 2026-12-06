# RepairTrack – Laptop Repair Progress Tracking and Customer Notification System

RepairTrack is a MERN stack web application that helps laptop repair shops manage repair records, assign technicians, track status changes over time, and keep customers informed through email notifications and public repair tracking.

It is developed as an academic capstone project for a final-year BSc IT programme, and is also suitable as a portfolio demonstration of full-stack web development with role-based access control.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Repair Status Workflow](#repair-status-workflow)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Application Usage](#application-usage)
- [API Overview](#api-overview)
- [Repair Time Estimation](#repair-time-estimation)
- [Security](#security)
- [Testing](#testing)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Project Overview

Laptop repair shops often rely on paper notes, informal phone updates, or fragmented spreadsheets. That makes it difficult to answer a simple customer question: *Where is my laptop in the repair process?*

RepairTrack centralises repair operations in a single system:

- **Staff** register customers and devices, create repairs with unique Repair IDs, assign technicians, update status, and estimate completion time from historical data.
- **Customers** register or receive a Repair ID, track progress on a public tracking page or a personal dashboard, and receive email updates when status changes.

The application separates concerns across a React frontend, an Express REST API, and MongoDB persistence, with JWT-based authentication and role-based authorization for admin, technician, and customer users.

---

## Key Features

- **Authentication and accounts** — Customer registration and login; staff login; JWT session tokens; forgot-password OTP flow and password reset.
- **Role-based dashboards** — Separate admin, technician, and customer experiences with protected routes.
- **Customer and device management** — Staff can create walk-in customers and register laptops linked to a customer.
- **Repair registration** — Creates a unique Repair ID (for example `RT-YYYYMMDD-XXXXXX`), captures problem description, issue category, cost, and optional hour-based duration fields.
- **Technician assignment** — Admins select an active technician when creating or reassigning a repair; technicians are auto-assigned to themselves when they create a repair.
- **Status updates and history** — Staff update repair status along a defined workflow; each change is recorded in status history.
- **Pagination, search, and filters** — Staff repair lists support paging, text search, and status filtering; archived repairs are excluded from default lists.
- **Customer tracking** — Authenticated customers view their own repairs; anyone with a Repair ID and registered phone can use public tracking.
- **Email notifications** — Registration confirmation and status-update emails via Nodemailer/SMTP (when email credentials are configured).
- **Repair time estimation** — Median calendar-day estimate from similar completed repairs in the same issue category (minimum five matches); manual estimate when history is insufficient.
- **Soft archive and restore** — Admins can archive repairs (hidden from normal lists and public tracking) and restore them later without permanently deleting records.
- **Technician account management** — Admins can create, deactivate, and reactivate technician accounts.

---

## User Roles

| Role | Responsibilities |
|------|------------------|
| **Admin** | Full staff access: manage technicians, devices, and all non-archived repairs; create/assign repairs; update status; edit repair details; archive/restore; view archived repairs; configure shop-facing admin screens. |
| **Technician** | View and work on **assigned** repairs only; create repairs (auto-assigned to self); update status and permitted edit fields on assigned jobs; cannot archive/restore or reassign technicians; completed repairs are view/history-focused in the UI. |
| **Customer** | Register/login; view **own** repairs on the customer dashboard; use public track with Repair ID + phone; no create/edit/archive permissions on repairs. |

---

## Repair Status Workflow

Repairs move through these statuses (in order):

1. Received  
2. Diagnosing  
3. Waiting for Parts  
4. Repairing  
5. Testing  
6. Ready for Pickup  
7. Completed  

When a repair is marked **Completed**, the system records completion timestamps used for historical duration calculations.

---

## Technology Stack

### Frontend

| Technology | Use in RepairTrack |
|------------|--------------------|
| React.js | UI components and dashboards |
| JavaScript | Application logic |
| Vite | Dev server and production builds |
| React Router | Client-side routing |
| CSS | Page and layout styling |
| Lucide React | Staff dashboard icons |

### Backend

| Technology | Use in RepairTrack |
|------------|--------------------|
| Node.js | Runtime |
| Express.js | REST API |
| JSON Web Tokens (JWT) | Authentication |
| bcryptjs | Password hashing |
| Nodemailer | Email delivery |
| dotenv | Environment configuration |
| cors | Cross-origin requests from the frontend |

### Database

| Technology | Use in RepairTrack |
|------------|--------------------|
| MongoDB | Document storage |
| Mongoose | Schemas and data access |

### Development and testing

Git, GitHub, VS Code, and Postman (or similar) for version control, collaboration, editing, and API exploration. Backend helper scripts support model checks and estimation verification (see [Testing](#testing)).

---

## System Architecture

RepairTrack follows a three-layer architecture:

```mermaid
flowchart LR
  subgraph presentation [Presentation Layer]
    ReactUI[React + Vite Frontend]
  end
  subgraph application [Application Layer]
    ExpressAPI[Express REST API]
    Auth[JWT Auth and Roles]
    Services[Email and Estimation Utilities]
  end
  subgraph data [Database Layer]
    Mongo[(MongoDB)]
  end
  ReactUI -->|HTTP JSON /api| ExpressAPI
  ExpressAPI --> Auth
  ExpressAPI --> Services
  ExpressAPI --> Mongo
```

- **Presentation layer** — React SPA (marketing pages, auth, customer dashboard, admin/technician shells).
- **Application layer** — Express routes, controllers, middleware, email service, and repair-estimation utility.
- **Database layer** — MongoDB collections accessed through Mongoose models (`User`, `Customer`, `Device`, `Repair`, `StatusHistory`, `Notification`).

---

## Project Folder Structure

Simplified view of the repository (non-exhaustive):

```text
RepairTrack/
├── README.md
├── .gitignore
├── backend/
│   ├── server.js
│   ├── createAdmin.js
│   ├── package.json
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   │   └── repairEstimation.js
│   ├── test-models.js
│   ├── test-database.js
│   └── test-repair-estimation.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        ├── hooks/
        ├── layouts/
        ├── pages/
        │   ├── admin/
        │   ├── technician/
        │   ├── staff/
        │   └── ...
        └── utils/
```

---

## Installation and Setup

### Prerequisites

- Node.js and npm  
- MongoDB Atlas (or a local MongoDB instance)  
- A Git client  
- Optional: SMTP credentials for email notifications  

### 1. Clone the repository

```bash
git clone https://github.com/AnamikaPrajapati01/RepairTrack.git
cd RepairTrack
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure environment variables

Create a `backend/.env` file (never commit this file). See [Environment Variables](#environment-variables) for required names and placeholders.

Create a `frontend/.env` file with the API base URL, for example:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Create an admin account (optional first-time setup)

From the `backend` directory, after `backend/.env` is configured:

```bash
npm run create-admin
```

This uses the `ADMIN_*` variables to create or update an admin user.

### 6. Start the backend

```bash
cd backend
npm start
```

For local development with auto-reload (requires [nodemon](https://www.npmjs.com/package/nodemon) available):

```bash
npm run dev
```

The API listens on `PORT` from `.env` (default `5000`).

### 7. Start the frontend

```bash
cd frontend
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

---

## Environment Variables

Actual `.env` files are listed in `.gitignore` and **must never be committed**. Use placeholders only when sharing configuration examples.

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API server port (e.g. `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `ADMIN_NAME` | Display name for bootstrap admin |
| `ADMIN_EMAIL` | Email for bootstrap admin |
| `ADMIN_PASSWORD` | Password for bootstrap admin (use a strong value) |
| `ADMIN_PHONE` | Optional phone for bootstrap admin |
| `EMAIL_HOST` | SMTP host |
| `EMAIL_PORT` | SMTP port (e.g. `587`) |
| `EMAIL_USER` | SMTP username |
| `EMAIL_PASS` | SMTP password or app password |
| `EMAIL_FROM` | From header for outgoing mail |
| `FRONTEND_URL` | Frontend origin (used where applicable for app links) |

Example shape (placeholders only):

```env
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@HOST/DATABASE
JWT_SECRET=replace-with-a-long-random-string
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-me
ADMIN_PHONE=
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=noreply@example.com
EMAIL_PASS=replace-me
EMAIL_FROM=RepairTrack <noreply@example.com>
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Base URL for the backend API (e.g. `http://localhost:5000/api`) |

```env
VITE_API_URL=http://localhost:5000/api
```

> Note: A committed `.env.example` template is recommended for onboarding; if it is not present in the repository yet, create local `.env` files from the tables above.

---

## Application Usage

### Admin

1. Sign in at `/login` with an admin account.  
2. Use `/admin-dashboard` for overview, all repairs, add repair, archived repairs, devices, technicians, and settings.  
3. When adding a repair, select customer/device (or create new), choose an issue category, assign a technician, and review the automatic or manual duration estimate.  
4. Update status, edit details, reassign technicians, and archive/restore as needed.

### Technician

1. Sign in and open `/technician-dashboard`.  
2. Work from **My Repairs**, filtered views (in progress / ready / completed), and **Add Repair**.  
3. New repairs are assigned to the logged-in technician automatically.  
4. Update status and edit permitted fields on assigned, non-completed repairs; use history on completed jobs.

### Customer

1. Register at `/register` or sign in at `/login`.  
2. Open `/dashboard` to see personal repair history, status progress, and estimated completion (when available).  
3. Use `/track` with Repair ID and registered phone for public tracking without a full staff login.

Marketing pages such as `/`, `/features`, and `/how-it-works` introduce the product to visitors.

---

## API Overview

Base path: `/api` (plus a root `GET /` health/welcome message).

Unless noted, protected routes require header:

```http
Authorization: Bearer <jwt>
```

### Auth — `/api/auth`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/register` | Public | Register customer account |
| POST | `/login` | Public | Login (any role) |
| POST | `/forgot-password` | Public | Request password-reset OTP |
| POST | `/reset-password` | Public | Reset password with OTP |
| GET | `/me` | JWT | Current authenticated user |

### Users — `/api/users`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/technicians` | Admin | List technicians |
| POST | `/technicians` | Admin | Create technician |
| PATCH | `/technicians/:id/deactivate` | Admin | Deactivate technician |
| PATCH | `/technicians/:id/reactivate` | Admin | Reactivate technician |

### Customers — `/api/customers`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/` | Admin, Technician | List customers |
| POST | `/` | Admin, Technician | Create walk-in customer |

### Devices — `/api/devices`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/` | Admin, Technician | List devices (optional `customerId`) |
| POST | `/` | Admin, Technician | Register device |

### Repairs — `/api/repairs`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | Admin, Technician | Create repair |
| GET | `/` | Admin, Technician | List repairs (`page`, `limit`, `search`, `status`, `archived`) |
| GET | `/estimation-preview` | Admin, Technician | Preview median estimate for an issue category |
| GET | `/my-repairs` | Customer | Customer’s own active repairs |
| POST | `/track` | Public | Track by Repair ID + phone |
| PATCH | `/:id/status` | Admin, Technician | Update status |
| PATCH | `/:id/assign` | Admin | Assign/reassign technician |
| PATCH | `/:id` | Admin, Technician | Edit repair details (role-limited) |
| DELETE | `/:id` | Admin | Soft-archive repair |
| PATCH | `/:id/restore` | Admin | Restore archived repair |
| GET | `/:id/history` | JWT (access-checked) | Status history |

---

## Repair Time Estimation

RepairTrack estimates completion time using historical data in the same **issue category** (for example Screen Problem, Battery Problem, Software Problem).

**How it works**

1. Staff select an issue category when registering a repair.  
2. The backend loads completed, non-archived repairs in that category with valid received and completion dates.  
3. It computes each repair’s duration in **calendar days**.  
4. If at least **five** similar repairs exist, it uses the **median** duration and derives an estimated completion date.  
5. If fewer than five matches exist (or none), staff must enter a **manual** estimate in days.  
6. A provided manual estimate is stored as manual and is not overwritten by an automatic value.  

Estimates are **indicative only**. Waiting for parts, complex diagnosis, or other delays can change the real completion date. The UI presents estimates as non-guaranteed forecasts for customers and staff.

---

## Security

RepairTrack’s security controls (as implemented) include:

- **JWT authentication** — Access tokens issued on login/registration; protected routes verify `Authorization: Bearer` tokens.  
- **Password hashing** — Passwords stored with bcrypt; API responses do not return password hashes.  
- **Role-based authorization** — Middleware restricts routes to admin, technician, and/or customer as appropriate.  
- **Technician isolation** — Technicians only list/update repairs assigned to them; create ignores a forged technician ID in the body.  
- **Customer isolation** — Customers only retrieve their own repairs via `/my-repairs`; public track requires matching Repair ID and phone.  
- **Soft delete** — Archiving hides repairs from default lists and public tracking without destroying history/notifications.  
- **Environment protection** — Secrets load from `.env`; `.gitignore` excludes `.env` and `.env.*` from version control.  
- **Estimation privacy** — Estimation preview returns aggregate statistics only, not other customers’ repair details.

Always keep production secrets out of source control and use strong, unique values for `JWT_SECRET` and account passwords.

---

## Testing

There is **no formal automated test suite** wired to `npm test` on the backend (`npm test` currently prints that no tests are specified). Available practical checks:

### Backend helper scripts

From `backend/`:

```bash
node test-models.js
node test-database.js
node test-repair-estimation.js
```

- `test-models.js` — Model validation behaviour  
- `test-database.js` — Connectivity and sample document relationships (uses env MongoDB; cleans up temporary records when successful)  
- `test-repair-estimation.js` — Median helper checks and estimation scenarios with temporary seeded data (cleaned up afterward)

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

### Manual / API testing

Use the running app and tools such as Postman to verify login redirects by role, repair CRUD permissions, archive/restore, public tracking, and email delivery when SMTP is configured.

---

## Future Improvements

Possible enhancements (not currently implemented as product features):

- Formal automated API and UI test suites  
- Richer reporting and analytics for shop managers  
- Inventory / parts tracking integrated with “Waiting for Parts”  
- Push or SMS notifications in addition to email  
- Stronger production hardening (rate limiting, structured logging, secrets manager)  
- Deployment guides for cloud hosting of API, frontend, and database  

---

## Author

**Anamika Prajapati**

- GitHub: [https://github.com/AnamikaPrajapati01](https://github.com/AnamikaPrajapati01)  
- Project repository: [https://github.com/AnamikaPrajapati01/RepairTrack](https://github.com/AnamikaPrajapati01/RepairTrack)

---

*RepairTrack — academic capstone / portfolio project for laptop repair progress tracking and customer notification.*
