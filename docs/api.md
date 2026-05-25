# EstatePro CRM - API Documentation

This document describes the key REST API routes implemented inside the Next.js App Router for session auth, property management, lead handling, and viewing appointments.

---

## Authentication Endpoints

### 1. Register Account
* **URL**: `/api/auth/register`
* **Method**: `POST`
* **Access**: Public
* **Payload**:
  ```json
  {
    "name": "Sarah Connor",
    "email": "agent@realestatecrm.dev",
    "phone": "+201000000002",
    "password": "Agent123456",
    "role": "AGENT",
    "bio": "SarahConnor has over 8 years experience...",
    "specialization": "Luxury Residential",
    "experienceYears": 8,
    "licenseNumber": "RE-LIC-98472"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "message": "Registration successful",
    "user": {
      "id": "uuid-string",
      "name": "Sarah Connor",
      "email": "agent@realestatecrm.dev",
      "role": "AGENT"
    }
  }
  ```

### 2. Login Account
* **URL**: `/api/auth/login`
* **Method**: `POST`
* **Access**: Public
* **Payload**:
  ```json
  {
    "email": "admin@realestatecrm.dev",
    "password": "Admin123456"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "message": "Login successful",
    "user": {
      "id": "uuid-string",
      "name": "Admin Manager",
      "email": "admin@realestatecrm.dev",
      "role": "ADMIN"
    }
  }
  ```

### 3. Logout Account
* **URL**: `/api/auth/logout`
* **Method**: `POST`
* **Access**: Logged-in Session
* **Response (200 OK)**:
  ```json
  {
    "message": "Logged out successfully"
  }
  ```

### 4. Check active profile
* **URL**: `/api/auth/me`
* **Method**: `GET`
* **Access**: Public (resolves active cookies)
* **Response (200 OK)**: Returns the current user profile including agent profile metrics, or `null`.

---

## Client Operations

### 1. Submit Property Inquiry (Lead capture)
* **URL**: `/api/leads`
* **Method**: `POST`
* **Access**: Public / Authenticated Clients
* **Payload**:
  ```json
  {
    "propertyId": "property-uuid",
    "name": "John Doe",
    "email": "client@realestatecrm.dev",
    "phone": "+201111111111",
    "message": "I am highly interested in..."
  }
  ```
* **Behavior**: Auto-assigns the inquiry lead to the agent who created the target property listing.

### 2. Book viewing appointment
* **URL**: `/api/appointments`
* **Method**: `POST`
* **Access**: Authenticated Clients Only
* **Payload**:
  ```json
  {
    "propertyId": "property-uuid",
    "scheduledAt": "2026-06-01T14:30:00.000Z",
    "notes": "Prefer morning slots"
  }
  ```
* **Behavior**: Transactionally creates a Lead with status `VIEWING_SCHEDULED`, creates the viewing appointment, and writes a follow-up log.

---

## Agent Operations

### 1. Create property
* **URL**: `/api/agent/properties`
* **Method**: `POST`
* **Access**: Authenticated APPROVED Agents / Admins
* **Behavior**: Parses Zod checks, generates unique slugs, and maps listings with status `PENDING` by default.

### 2. Update own property
* **URL**: `/api/agent/properties/[id]`
* **Method**: `PUT`
* **Access**: Authenticated Owner Agent / Admins
* **Behavior**: Re-saves properties and resets their status to `PENDING` to trigger administrative moderation review.

### 3. Update assigned Lead Status / Log Follow-ups
* **URL**: `/api/agent/leads/[id]`
* **Method**: `PUT`
* **Access**: Assigned Broker / Admins
* **Payload**:
  ```json
  {
    "status": "CLOSED",
    "note": "Client signed the offer sheet!",
    "nextFollowUpAt": null
  }
  ```
* **Behavior**: Transactionally updates lead status. If updated to `CLOSED`, it logs a Deal record (generating 2.5% sales commission or 1-month rental commission) and updates the Property status to `SOLD` or `RENTED`.

---

## Admin Operations

### 1. Approve Agent Profile
* **URL**: `/api/admin/agents/[id]`
* **Method**: `PUT`
* **Access**: Admins Only
* **Payload**: `{ "status": "APPROVED" }` (or `REJECTED`)

### 2. Approve Property Listings
* **URL**: `/api/admin/properties/[id]`
* **Method**: `PUT`
* **Access**: Admins Only
* **Payload**: `{ "status": "APPROVED" }` (or `REJECTED`)

### 3. Delegate/Assign Lead to Agent
* **URL**: `/api/admin/leads/[id]`
* **Method**: `PUT`
* **Access**: Admins Only
* **Payload**: `{ "assignedAgentId": "agent-uuid" }`
