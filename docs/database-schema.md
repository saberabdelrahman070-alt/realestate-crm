# EstatePro CRM - Database Schema

This document details the relational database schema implemented in SQLite via Prisma ORM for the **RealEstate CRM — Property Sales & Rental Management System**.

---

## Relation Diagram (Entity Summary)

* **User [1] <---> [0..1] AgentProfile** (Cascade delete on user)
* **User [1] <---> [0..*] Property** (Agent listing ownership)
* **User [1] <---> [0..*] Lead** (As client or assigned agent)
* **PropertyCategory [1] <---> [0..*] Property** (Listing categorization)
* **Location [1] <---> [0..*] Property** (Listing address coords)
* **Property [1] <---> [0..*] PropertyImage** (Gallery images)
* **Property [1] <---> [0..*] PropertyAmenity <---> [1] Amenity** (M:N tags mapping)
* **Lead [1] <---> [0..*] ViewingAppointment** (Referential visits log)
* **Lead [1] <---> [0..*] FollowUp** (Broker timeline logs)
* **User [1] <---> [0..*] SavedProperty <---> [1] Property** (Bookmark listings mapping)
* **Lead [1] <---> [0..1] Deal** (Sales conversion and commission log)

---

## Model Columns

### 1. User
Base account registry storing credentials and roles.
* `id` (String, UUID, PK)
* `name` (String)
* `email` (String, Unique)
* `passwordHash` (String)
* `role` (String, default: "CLIENT") — Values: `CLIENT`, `AGENT`, `ADMIN`
* `avatarUrl` (String, Optional)
* `phone` (String, Optional)
* `createdAt` (DateTime)
* `updatedAt` (DateTime)

### 2. AgentProfile
Specialized broker parameters.
* `id` (String, UUID, PK)
* `userId` (String, Unique, FK -> User)
* `bio` (String)
* `specialization` (String)
* `licenseNumber` (String, Optional)
* `experienceYears` (Int)
* `status` (String, default: "PENDING") — Values: `PENDING`, `APPROVED`, `REJECTED`

### 3. Property
Core real estate listing database.
* `id` (String, UUID, PK)
* `agentId` (String, FK -> User)
* `categoryId` (String, FK -> PropertyCategory)
* `locationId` (String, FK -> Location)
* `title` (String)
* `slug` (String, Unique)
* `description` (String)
* `price` (Float)
* `listingType` (String) — Values: `SALE`, `RENT`
* `propertyType` (String) — Values: `APARTMENT`, `VILLA`, `OFFICE`, `STUDIO`, `LAND`, `COMMERCIAL`
* `status` (String, default: "PENDING") — Values: `PENDING`, `APPROVED`, `REJECTED`, `SOLD`, `RENTED`, `INACTIVE`
* `bedrooms` (Int, default: 0)
* `bathrooms` (Int, default: 0)
* `areaSqm` (Float)
* `parkingSpaces` (Int, default: 0)
* `furnished` (Boolean, default: false)
* `imageUrl` (String, Optional)

### 4. Lead (Inquiry)
Inbound customer pipeline capturing leads.
* `id` (String, UUID, PK)
* `clientId` (String, Optional, FK -> User)
* `propertyId` (String, FK -> Property)
* `assignedAgentId` (String, Optional, FK -> User)
* `name` (String)
* `email` (String)
* `phone` (String)
* `message` (String)
* `status` (String, default: "NEW") — Values: `NEW`, `CONTACTED`, `VIEWING_SCHEDULED`, `NEGOTIATING`, `CLOSED`, `LOST`
* `source` (String, default: "WEBSITE") — Values: `WEBSITE`, `PHONE`, `WHATSAPP`, `REFERRAL`, `SOCIAL_MEDIA`

### 5. ViewingAppointment
Scheduled viewing slots for prospective buyers.
* `id` (String, UUID, PK)
* `leadId` (String, FK -> Lead)
* `propertyId` (String, FK -> Property)
* `clientId` (String, Optional, FK -> User)
* `agentId` (String, FK -> User)
* `scheduledAt` (DateTime)
* `status` (String, default: "SCHEDULED") — Values: `SCHEDULED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`
* `notes` (String, Optional)

### 6. Deal
Accrued financial closeout ledger.
* `id` (String, UUID, PK)
* `propertyId` (String, FK -> Property)
* `agentId` (String, FK -> User)
* `clientId` (String, Optional, FK -> User)
* `leadId` (String, Optional, FK -> Lead)
* `dealType` (String) — Values: `SALE`, `RENT`
* `finalPrice` (Float)
* `commission` (Float)
* `closedAt` (DateTime)
