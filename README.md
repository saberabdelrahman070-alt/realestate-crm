# EstatePro CRM — Property Sales & Rental Management System

🚀 **EstatePro CRM** is a complete, production-ready portfolio project featuring a full-stack real estate listing engine and SaaS CRM. The platform implements double-layer authentication, automated lead capture pipelines, viewing appointments, database transaction safety, and granular role dashboards for clients, agents, and administrators.

---

## 🔗 Portals & Live Showcase
* **Live Demo**: `https://estateprocrm.dev` *(Portfolio Placeholder)*
* **Screenshots**: `https://github.com/username/estatepro-crm/screenshots` *(Placeholder)*

---

## 🌟 Key Features

* **Public Portal**: Stunning landing page, property catalog with advanced sidebar filters (keyword, listing type, bedrooms, city, pricing limits), details page, and active verified agents listings directory.
* **Client Portal**: Track saved properties, review inquiries status (NEW, CONTACTED, NEGOTIATING, CLOSED, LOST), review tour calendar dates, and manage account details.
* **Agent Cockpit**: Create/edit property listings (defaults to `PENDING` review), review assigned client leads, update lead conversion stages, record timeline follow-up notes, and track closed deals and commission fees.
* **Admin Terminal**: Verify and approve/reject agent applications, approve/reject property listings, delegator lead agent assigner, audit all scheduled appointments, and review agency-wide financial reports.
* **Robust Business Rules**:
  * Only approved properties appear publicly.
  * Agents can only modify or delete listings they own.
  * Inquiries submitted on properties are auto-assigned to the listing agent.
  * Deals are transactionally compiled upon closing leads, computing commissions and setting the property status to `SOLD` or `RENTED`.

---

## 🛠️ Technical Stack

* **Frontend**: Next.js App Router (React 19), TypeScript, Tailwind CSS, Lucide Icons, React Hook Form, Zod.
* **Backend**: Next.js API Routes, Prisma ORM, SQLite Database.
* **Authentication**: HTTP-Only Cookie Session, JSON Web Tokens (JWT) signed with Edge-safe `jose`.

---

## 📁 Folder Structure

```
src/
├── app/                  # Next.js App Router
│   ├── (auth)/           # Centered auth pages (login, register)
│   ├── (public)/         # Public listing, details, agents, info
│   ├── dashboard/        # Role-based secure panels
│   │   ├── client/       # Client Dashboard
│   │   ├── agent/        # Agent Dashboard
│   │   └── admin/        # Admin Dashboard
│   ├── api/              # Database APIs (auth, properties, leads, admins)
├── components/           # UI Components
│   ├── layout/           # Shared public Navbar & Footer
│   ├── dashboard/        # Sidebar, approvals, selectors
│   └── properties/       # Save buttons, booking & inquiry forms
├── lib/                  # Helpers
│   ├── db.ts             # Prisma Client singleton
│   ├── auth.ts           # Session cookies and password hashing
│   ├── auth-edge.ts      # Edge-safe middleware JWT verification
│   └── validations/      # Zod validation schemas
prisma/
├── schema.prisma         # SQLite database schema
└── seed.ts               # Dinamically hashed database seed
```

---

## 🔑 Demo Accounts

To test the role-based dashboard redirection, use these pre-seeded demo accounts:

### 1. Agency Administrator
* **Email**: `admin@realestatecrm.dev`
* **Password**: `Admin123456`

### 2. Approved Agent (Active Listings)
* **Email**: `agent@realestatecrm.dev`
* **Password**: `Agent123456`

### 3. Client Account (Saves & Bookings)
* **Email**: `client@realestatecrm.dev`
* **Password**: `Client123456`

---

## ⚙️ Local Development Instructions

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/username/estatepro-crm.git
cd estatepro-crm
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-this-secret-key-123456789"
APP_URL="http://localhost:3000"
```

### 3. Initialize & Seed Database
Sync your local SQLite database using Prisma migrations and execute the seed script:
```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
```

### 4. Boot Dev Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 📋 Build & Verification Commands

Verify schema synchronization, TypeScript compliance, and production bundling before shipping:

* **Regenerate Client**: `npx prisma generate`
* **Apply Schema**: `npx prisma db push`
* **Run Seed**: `npm run prisma:seed`
* **Prisma Reset**: `npm run db:reset`
* **TypeScript Check**: `npm run typecheck`
* **Production Build**: `npm run build`

---

## 📝 CV Bullet Section

Showcase this project on your CV / Resume:

> "Built a full-stack real estate CRM and property management platform with client, agent, and admin dashboards, property listings, lead management, viewing appointments, saved properties, sales pipeline tracking, analytics, approval workflows, and role-based authentication using Next.js, TypeScript, Prisma, SQLite, and Tailwind CSS."

---

## 🚀 Future Roadmap Improvements

* **Interactive Map Integration**: Embed Leaflet or Mapbox on `/properties` to search listings spatially.
* **Direct WebRTC Chat**: Establish a live websocket secure chat between clients and assigned brokers.
* **Document Management**: Add PDF contract builders, allowing clients to sign digital leases directly in their dashboard.
