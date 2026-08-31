# Radhe Krushna Refrigeration - Appliance Repair Management System (Gemini AI Context)

This document provides a complete technical snapshot, architectural breakdown, database schema, and operational context for the **Radhe Krushna Refrigeration** Appliance Repair Management System codebase.

---

## 1. Project Overview & Business Purpose

This application is a localized, full-stack **Appliance Repair Management System** tailored for **Radhe Krushna Refrigeration**, specializing in service, maintenance, and repair of Washing Machines, Refrigerators, and Microwaves.

### Key Terminology Mapping & Capabilities:
- **Customers** (Database entity: `Client`): Track customer details, contact info, appliance brand/model (`company`), repair status, estimate value (`value`), appliance type (`category`), documents, and repair notes.
- **Service Board** (Database entity: `PipelineStage`): Drag-and-drop repair job tracking across exact repair pipeline stages:
  1. `New Enquiry` (Blue)
  2. `Inspection Scheduled` (Yellow)
  3. `Estimate Given` (Orange)
  4. `Waiting for Parts / Repairing` (Purple)
  5. `Repaired & Delivered` (Green)
  6. `Cancelled / Unrepairable` (Red)
- **Service Bills & Billing** (Database entity: `Invoice`): Create itemized service bills (spare parts + labor charges) linked to customers. Features `"SERVICE BILL"` PDF exports and 1-click direct WhatsApp sharing.
- **Service Tasks & Repairs** (Database entity: `Task`): Schedule technician visits, parts procurement, and repair deadlines tied to customer accounts.
- **AI Service Prioritization Engine**: Automated heuristic engine (`ai-prioritizer.ts`) that scores pending repair tasks based on repair value, repair stage urgency, priority levels, overdue status, and an **Emergency Refrigerator rule (+15 pts)** for perishable food risk.
- **Appliance Types** (Database entity: `ProductCategory`): Pre-configured categories (`"Refrigerator"`, `"Washing Machine"`, `"Microwave"`).
- **Shop Profile**: Business settings (`CompanyProfile`) configured with company name *"Radhe Krushna Refrigeration"* and tagline *"Specialist in Service & Repair of: Washing Machines, Refrigerators, Microwaves"*.

---

## 2. Tech Stack & Dependencies

- **Framework**: Next.js 16 (App Router) with React 19 & TypeScript.
- **Database & ORM**: SQLite (`prisma/dev.db`) managed via Prisma ORM 6.4.
- **Authentication**: NextAuth.js v4 Credentials provider & `bcryptjs`.
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React icons.
- **Drag and Drop**: `@hello-pangea/dnd` for Service Board columns.
- **PDF Generation**: `jspdf` & `jspdf-autotable` rendering `"SERVICE BILL"` header.
- **WhatsApp**: `whatsapp-utils.ts` producing `https://wa.me/` direct messaging links with repair bill summaries.
- **Spreadsheet Operations**: `xlsx` (SheetJS) for Excel customer import/export.

---

## 3. Database Schema (Prisma / SQLite)

```prisma
model User {
  id        String   @id @default(cuid())
  name      String?
  email     String   @unique
  password  String?
  image     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Client { // Represents Customer Records
  id          String    @id @default(cuid())
  name        String
  email       String
  phone       String?
  company     String?   // Appliance Brand & Model (e.g. "LG Double Door 340L")
  address     String?
  category    String?   @default("Refrigerator") // Appliance Type
  value       Float     @default(0)              // Repair Estimate (₹)
  status      String    @default("New Enquiry")   // Repair Status Stage
  avatarUrl   String?
  documentUrl String?
  notes       String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  tasks       Task[]
  invoices    Invoice[]
}

model Task {
  id          String   @id @default(cuid())
  title       String
  description String?
  dueDate     DateTime
  priority    String   @default("MEDIUM")
  isCompleted Boolean  @default(false)
  clientId    String?
  client      Client?  @relation(fields: [clientId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model PipelineStage {
  id        String   @id @default(cuid())
  name      String   @unique
  order     Int
  color     String   @default("#6366f1")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Invoice { // Represents Service Bills
  id            String   @id @default(cuid())
  invoiceNumber String   @unique
  amount        Float
  status        String   @default("DRAFT")
  dueDate       DateTime
  items         String   // JSON string of spare parts / service labor items
  clientId      String
  client        Client   @relation(fields: [clientId], references: [id], onDelete: Cascade)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model ProductCategory { // Represents Appliance Types
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model CompanyProfile { // Represents Radhe Krushna Shop Profile
  id          String   @id @default("default")
  companyName String   @default("Radhe Krushna Refrigeration")
  tagline     String?  @default("Specialist in Service & Repair of: Washing Machines, Refrigerators, Microwaves")
  email       String?
  phone       String?
  address     String?
  gstNumber   String?
  logoUrl     String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## 4. Key Business Logic Subsystems

### A. AI Service Prioritizer (`src/lib/ai-prioritizer.ts`)
1. **Overdue Status**: Overdue repair tasks score +35 to +60 points. Tasks due within 24 hours receive +25 points.
2. **High-Value Repair Estimate**: Repair values score up to +30 points (`value >= 3000`).
3. **Emergency Refrigerator Rule**: Automatically grants **+15 priority points** if the customer's appliance type includes `"Refrigerator"` or `"Fridge"` (perishable food risk).
4. **Service Board Stage Urgency**: `Waiting for Parts / Repairing` (+20 pts), `Estimate Given` (+15 pts), `Inspection Scheduled` (+12 pts).

### B. Service Bill PDF & WhatsApp Integration
- `pdf-generator.ts` generates branded PDFs titled `"SERVICE BILL"`.
- `whatsapp-utils.ts` formats customer WhatsApp links with pre-filled message:
  *"Hello [Customer Name], your service bill from Radhe Krushna Refrigeration for amount ₹[Amount] is ready..."*

---

## 5. Development & Seed Commands

```bash
# Start development server
cmd /c "npm run dev"

# Seed Radhe Krushna Refrigeration stages, categories, & customer repair data
cmd /c "npm run db:seed"
```
