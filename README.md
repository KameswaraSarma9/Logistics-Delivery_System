# 🚚 Logistics & Delivery Management System

A full-stack MERN application for managing end-to-end delivery operations across three roles: **Admin**, **Delivery Agent**, and **Customer**. Built with real-time order tracking, role-based dashboards, and payment integration.

## ✨ Features

- **JWT Authentication** with role-based access control (bcrypt password hashing)
- **Customer**: create orders, track live delivery on an animated map, view an animated Swiggy-style status timeline, order history
- **Delivery Agent**: accept/reject deliveries, update status (Picked Up → In Transit → Delivered), share live location, view earnings
- **Admin**: analytics dashboard, manage users & agents, assign orders, revenue & success-rate stats
- **Smart Dispatch**: new orders are auto-assigned to the nearest available agent by live location (falls back to manual admin assignment if no agent location is known yet)
- **Real-time tracking** via Socket.IO: order-specific rooms broadcast live agent GPS position, order status changes, and admin/customer notifications instantly
- **Interactive live map**: Leaflet + OpenStreetMap (free, no API key needed) showing pickup/drop markers, route line, and a live-moving agent marker
- **Animated UI**: Framer Motion page transitions, staggered card entrances, pulsing "live" status indicators, and an animated step-by-step delivery timeline
- **Payments**: Razorpay & Stripe integration + auto-generated PDF invoices
- **Maps/ETA**: Google Distance Matrix API integration for distance & ETA, with a free Haversine fallback when no API key is set
- **Route optimization**: nearest-neighbor route ordering for agents with multiple active deliveries
- **Email notifications** via Nodemailer (Brevo SMTP by default — free tier available)
- Responsive UI, dark mode, search/filter/pagination, loading skeletons, form validation

## 🛠️ Tech Stack

**Frontend:** React 18, TypeScript, Redux Toolkit, React Router, Tailwind CSS, Framer Motion, Leaflet + React-Leaflet (OpenStreetMap), Socket.IO client, Recharts, Vite
**Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.IO, JWT, bcrypt, PDFKit
**Payments:** Razorpay, Stripe
**Deployment:** Docker, Docker Compose, Vercel (frontend) + Render (backend)

## 📂 Project Structure

```
logistics-app/
├── backend/
│   ├── controllers/     # Route handler logic
│   ├── models/          # Mongoose schemas (User, Agent, Order, Payment)
│   ├── routes/          # Express routes
│   ├── middleware/      # Auth, error handling
│   ├── config/          # DB connection, Socket.IO setup
│   ├── utils/           # Geo/ETA calc, email, PDF invoice, seed script
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/        # admin/, agent/, customer/, auth/
│       ├── components/   # common/, dashboard/
│       ├── features/     # Redux slices (auth, orders, ui)
│       ├── services/     # axios API client, socket client
│       └── store/        # Redux store + typed hooks
└── docker-compose.yml
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local install or free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set at minimum:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string

All other keys (Stripe, Razorpay, Google Maps, SMTP) are **optional** — the app gracefully falls back (e.g. Haversine distance instead of Google Maps, skipped emails if SMTP isn't set) so you can run and demo it without any paid API keys.

```bash
npm run dev        # starts on http://localhost:5000
npm run seed        # optional: creates demo admin/agent/customer accounts
```

Demo login credentials after seeding:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | password123 |
| Agent | agent@demo.com | password123 |
| Customer | customer@demo.com | password123 |

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev        # starts on http://localhost:5173
```

### 3. Using Docker (both services + MongoDB)

```bash
cp backend/.env.example backend/.env   # fill in secrets first
docker-compose up --build
```
Frontend → http://localhost, Backend → http://localhost:5000

## 🔑 Environment Variables

See `backend/.env.example` and `frontend/.env.example` for the full list. Only `MONGO_URI` and `JWT_SECRET` are required to run the app end-to-end; payment gateways and Google Maps unlock the advanced features when configured.

## 📡 API Overview

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/orders` | Customer |
| GET | `/api/orders/my` | Customer |
| GET | `/api/orders/agent` | Agent |
| PUT | `/api/orders/:id/respond` | Agent |
| PUT | `/api/orders/:id/status` | Agent |
| GET | `/api/orders` | Admin |
| PUT | `/api/orders/:id/assign` | Admin |
| GET | `/api/admin/analytics` | Admin |
| GET | `/api/agents` | Admin |
| GET/PUT | `/api/agents/me` | Agent |
| PUT | `/api/agents/location` | Agent (live GPS ping) |
| PUT | `/api/agents/status` | Agent (quick availability toggle) |
| GET | `/api/agents/route` | Agent (route optimization) |
| POST | `/api/payments/razorpay/create` \| `/verify` | Customer |
| POST | `/api/payments/stripe/create` | Customer |

## 🧩 Socket.IO Events

- `order:new` — broadcast to admins on order creation
- `order:assigned` — sent to the assigned agent (manual or smart-dispatch auto-assignment)
- `order:status` — sent to customer + admins + anyone watching that order's room on any status change
- `order:watch` / `order:unwatch` (client→server) — join/leave an order-specific room to receive its live map updates
- `agent:locationUpdate` (client→server) / `agent:location` (server→client) — live agent GPS tracking, broadcast to the customer and to the order's room

## 🧠 Smart Dispatch

When a customer creates an order, the backend automatically looks for the nearest **available** agent (by straight-line distance to the pickup point) and assigns the order immediately — no admin action needed. If no agent has a known live location yet, it falls back to the first available agent so dispatch never silently fails in a demo setting. Admins can still manually reassign any order from the Admin → All Orders page.

## 📄 Resume Blurb

> Built a full-stack Logistics & Delivery Management System using the MERN stack with role-based authentication, real-time order tracking (Socket.IO), delivery agent management, an analytics dashboard, and Razorpay/Stripe payment integration with auto-generated PDF invoices — enabling end-to-end delivery operations across customer, agent, and admin roles.

**Top skills:** React.js • Node.js • Express.js • MongoDB • Socket.IO • JWT Authentication • TypeScript • Redux Toolkit
