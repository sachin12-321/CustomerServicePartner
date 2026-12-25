# WorkConnect — Local Worker & Customer Connection Platform

WorkConnect is a full-stack service marketplace connecting customers with trusted local professionals (Electricians, Plumbers, Carpenters, AC Repair technicians, Painters, Mechanics, Cleaning professionals, and Appliance Repair technicians).

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express.js, REST API, Socket.IO, Helmet, Express Rate Limit, Express Validator
- **Database:** MongoDB & Mongoose (with optional `mongodb-memory-server` fallback in local development)
- **Authentication & Security:** JWT tokens, bcrypt password hashing, role-based authorization (`customer`, `worker`, `admin`), file MIME/size validation
- **Integrations (with clearly documented dev fallbacks):**
  - **Cloudinary** for profile image uploads (falls back to `backend/uploads/` when keys are omitted)
  - **Google Maps API** for embedded service maps (falls back to an interactive location card linking to Google Maps when `VITE_GOOGLE_MAPS_API_KEY` is omitted)
  - **Socket.IO** for real-time booking chat, read receipts, typing indicators, and notifications
  - **Razorpay** for optional online payments (falls back to a clearly marked simulated dev payment when keys are omitted)

---

## Project Structure

```
.
├── backend/
│   ├── config/          # env, db, cloudinary, razorpay
│   ├── controllers/     # auth, service, worker, booking, review, message, notification, complaint, payment, contact, admin
│   ├── middleware/      # JWT auth/RBAC, multer upload validation, express-validator, error handler
│   ├── models/          # User, Worker, Service, Booking, Review, Message, Notification, Complaint, ContactMessage
│   ├── routes/          # Express routers for every module
│   ├── services/        # Socket.IO server, notification emitter, rating calculator, seed data
│   ├── utils/           # ApiError, asyncHandler, jwt, standalone seed script
│   ├── uploads/         # Local fallback storage for uploaded images
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── assets/      # Logo SVG
    │   ├── components/  # Reusable UI, WorkerCard, BookingModal, ReviewModal, ComplaintModal, MapView
    │   ├── context/     # AuthContext, NotificationContext, ToastContext
    │   ├── hooks/       # useDebounce
    │   ├── layouts/     # PublicLayout, DashboardLayout
    │   ├── pages/       # Public, Customer, Worker, Shared Messages, and Admin pages
    │   ├── routes/      # ProtectedRoute (RBAC)
    │   ├── services/    # Axios API client & Socket.IO manager
    │   └── utils/       # Formatters & icon mapping
    ├── .env.example
    └── vite.config.js
```

---

## Prerequisites

- **Node.js** v18+ (`winget install OpenJS.NodeJS.LTS` on Windows)
- **MongoDB** (local Community Server OR free MongoDB Atlas URI).  
  *If MongoDB is not running locally in development and `ALLOW_IN_MEMORY_DB=true`, the backend automatically falls back to `mongodb-memory-server` and seeds sample data.*

---

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env    # On Windows PowerShell: Copy-Item .env.example .env
npm install
# Edit .env with your MONGODB_URI and JWT_SECRET (or leave defaults for local dev fallback)
npm run seed            # Optional: seeds 8 services, demo workers, customers, admin, bookings & reviews
npm run dev             # Starts API + Socket.IO server at http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env    # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev             # Starts Vite dev server at http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## Seeded Demo Accounts (created by `npm run seed` or in-memory dev fallback)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@workconnect.local` | `Admin@123` (or `ADMIN_PASSWORD` in `.env`) |
| **Customer** | `ananya@example.com` | `Password@123` |
| **Worker (Verified Electrician)** | `rajesh.electric@example.com` | `Password@123` |
| **Worker (Pending Appliance Tech)** | `deepak.appliance@example.com` | `Password@123` |

---

## Key REST API Endpoints

- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password`
- **Services:** `GET /api/services`, `POST /api/services` (admin), `PUT /api/services/:id` (admin), `DELETE /api/services/:id` (admin)
- **Workers:** `GET /api/workers` (MongoDB filtering & pagination), `GET /api/workers/featured`, `GET /api/workers/:id`, `GET/PUT /api/workers/me/profile`, `PUT /api/workers/me/services`, `PUT /api/workers/me/availability`, `GET /api/workers/me/dashboard`
- **Bookings:** `POST /api/bookings` (conflict-checked), `GET /api/bookings/my`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/status`
- **Reviews:** `POST /api/reviews`, `GET /api/reviews/my`, `GET /api/reviews/worker/:workerId`, `GET /api/reviews/testimonials`, `DELETE /api/reviews/:id`
- **Messages:** `GET /api/messages/conversations`, `GET /api/messages/:bookingId`, `POST /api/messages/:bookingId` (+ real-time Socket.IO events `booking:join`, `message:send`, `message:new`, `message:read`, `typing`)
- **Notifications:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- **Complaints:** `POST /api/complaints`, `GET /api/complaints/my`
- **Payments:** `POST /api/payments/create-order`, `POST /api/payments/verify`
- **Contact:** `POST /api/contact`
- **Admin:** `GET /api/admin/overview`, `/customers`, `/workers`, `PATCH /workers/:id/verify`, `PATCH /users/:id/block`, `DELETE /users/:id`, `/bookings`, `/complaints`, `PATCH /complaints/:id`, `/reviews`, `/reports`

---

## Development Fallbacks (When External Keys Are Omitted)

1. **MongoDB:** When `MONGODB_URI` is unreachable and `ALLOW_IN_MEMORY_DB=true` in development, `mongodb-memory-server` starts automatically (data resets when server stops).
2. **Cloudinary:** When Cloudinary credentials are blank, uploaded profile photos are validated (JPG/PNG/WEBP, ≤ 5 MB) and stored in `backend/uploads/`, served at `/uploads/<filename>`.
3. **Razorpay:** When Razorpay credentials are blank, `/api/payments/create-order` returns `mode: "dev-fallback"` and simulates payment confirmation only in development.
4. **Google Maps:** When `VITE_GOOGLE_MAPS_API_KEY` is blank, `MapView` displays a styled location card with coordinates and a direct link to open the location in Google Maps.
