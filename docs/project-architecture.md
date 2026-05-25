# EstatePro CRM - Project Architecture

This document describes the technical architecture and design choices made in the **RealEstate CRM — Property Sales & Rental Management System** codebase.

---

## High-Level Technical Design

```mermaid
graph TD
  Client[Browser / Client Component] <---> Middleware[Next.js Edge Middleware]
  Middleware <---> NextServer[Next.js App Router Pages/APIs]
  NextServer <---> Prisma[Prisma ORM Client]
  Prisma <---> SQLite[(SQLite dev.db File)]
```

---

## 1. Directory Structure Details

The application utilizes the Next.js **App Router** structure under `src/`:
* `/app`: Handles layouts, routing, and APIs.
  * `(auth)`: Route group sharing centered auth card layout (`/login`, `/register`).
  * `(public)`: Public routes sharing Navbar and Footer layout.
  * `dashboard`: Protected subfolder utilizing sidebar panel shell layout. Resolves dynamically based on `UserRole` checks.
  * `api`: RESTful API routes handling transactional databases.
* `/components`: Atomic shared layout buttons, forms, and cards, grouped logically.
* `/lib`: Helper folders exposing the Prisma ORM singleton (`db.ts`), cryptographic session handlers (`auth.ts`, `auth-edge.ts`), and Zod forms (`schemas.ts`).

---

## 2. Authentication & Session Security Flow

Session management is built using lightweight, highly secure **HTTP-Only Cookies** and **JSON Web Tokens (JWT)**.

1. **Edge-Safe Secret Keys**: Next.js App Router middleware runs in the Edge runtime, which restricts standard Node.js APIs (such as node `crypto` used by some packages).
2. **Decoupled Verification**:
   * We utilize `jose` for signature verification as it compiles natively in both Node.js (API routes) and the Edge runtime (Next.js middleware).
   * Middleware (`src/middleware.ts`) intercepts all `/dashboard/*` requests, extracts the JWT, verifies it via `verifyEdgeToken`, and parses the user role.
   * If a user tries to access `/dashboard/admin` but has role `AGENT`, middleware automatically redirects them to `/dashboard/agent`.
3. **HTTP-Only Cookies**: Session tokens cannot be accessed via client-side JavaScript (`document.cookie`), fully securing the platform against Cross-Site Scripting (XSS) attacks.

---

## 3. Database & SQLite Transactional Safety

Although SQLite is lightweight and file-based, our platform enforces full transactional safety for operations that write to multiple tables simultaneously:

### Transactional Closeout (Logging Deals)
When an agent updates an inquiry lead's status to `CLOSED`, we run a **Prisma Database Transaction (`db.$transaction`)** to guarantee referential consistency:
1. It updates the `Lead` status to `CLOSED`.
2. It writes a timeline `FollowUp` note describing the closeout.
3. It maps and creates a `Deal` record, computing the accrued agent commission.
4. It updates the parent `Property` status to `SOLD` or `RENTED` to remove it from public search.

If any of these individual queries fail (e.g. database lock), Prisma automatically rolls back the entire set of operations, ensuring that no orphaned leads or deals are created!
