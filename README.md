# FleetBucket — Maritime Bucket Monitoring & Vessel Assignment System

**FleetBucket** is a full-stack TypeScript monorepo built with **Next.js (App Router)**, **NestJS**, **Prisma ORM**, and **PostgreSQL**, architected for live cloud deployment on **Supabase** and **Vercel**.

---

## Monorepo Structure

```text
fleetbucket/
├── apps/
│   ├── api/                 # NestJS + Prisma + PostgreSQL Backend (Supabase + Vercel Serverless ready)
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Normalized companies, vessels, buckets, transfer_logs
│   │   │   └── seed.ts         # Seeds 8 companies, 46 vessels, 14 buckets + Postgres triggers
│   │   ├── supabase/
│   │   │   └── migrations/0001_integrity_and_immutability.sql
│   │   ├── api/index.ts        # Vercel Serverless adapter for NestJS
│   │   └── src/                # PrismaModule, FleetModule, BucketsModule, TransfersModule
│   └── web/                 # Next.js 14 App Router + TypeScript + Tailwind CSS ("Maritime Command Deck")
│       └── src/
│           ├── app/            # Layout, dark-mode industrial styles, Command Deck page
│           ├── components/     # KPI Bar, Fleet Matrix, Master Table, Audit Log, Drawer & Modals
│           └── lib/            # Typed API client, offline ISO QR encoder, CSV exporter
└── package.json             # NPM Workspaces root
```

---

## Core Architecture & Data Integrity

1. **Single-Location Integrity Rule**:
   - Enforced at **both** the NestJS `prisma.$transaction` layer and the PostgreSQL engine level (`chk_buckets_single_location_integrity` `CHECK` constraint).
   - Every bucket holds strictly **one** active assignment (`VESSEL` with `vessel_id IS NOT NULL`, `YARD` with `vessel_id IS NULL`, or `REPAIR_BAY` with `vessel_id IS NULL`).
   - Safety locks prevent deploying `Damaged / Condemned` buckets onboard vessels and prevent archiving vessels or buckets while deployed.
2. **Immutable Movement Audit Trail**:
   - Every creation, transfer, edit, status change, and archive writes to `transfer_logs`.
   - Protected by a PostgreSQL `BEFORE UPDATE OR DELETE` trigger (`trg_transfer_logs_immutable`) that blocks any mutation or deletion of historical audit records.
3. **Pre-Loaded Fleet Roster**:
   - `prisma/seed.ts` idempotently seeds all **8 Shipping Companies**, **46 Vessels**, **14 realistic sample buckets**, and chronological movement history.

---

## 1. Local Development Setup

> **Prerequisite:** Install [Node.js 20+ LTS](https://nodejs.org/) so `node` and `npm` are available in your terminal.

1. **Install dependencies from the monorepo root:**
   ```bash
   npm install
   ```
2. **Configure environment files:**
   - Copy `apps/api/.env.example` to `apps/api/.env` and add your Supabase PostgreSQL `DATABASE_URL` (port `6543`) and `DIRECT_URL` (port `5432`).
   - Copy `apps/web/.env.example` to `apps/web/.env.local`.
3. **Push Prisma schema & seed the 8 companies, 46 vessels, and sample buckets:**
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. **Run the NestJS API and Next.js Frontend:**
   ```bash
   # Terminal 1 (http://localhost:4000)
   npm run dev:api

   # Terminal 2 (http://localhost:3000)
   npm run dev:web
   ```

---

## 2. Live Deployment (Supabase + Vercel)

### Step A — Supabase PostgreSQL
1. Create a new project on [Supabase](https://supabase.com/).
2. Open **Project Settings -> Database -> Connection String (ORM / Prisma)** and copy:
   - **Transaction Pooler (`6543`)** -> `DATABASE_URL` (ensure `?pgbouncer=true&connection_limit=1` is appended).
   - **Session Pooler / Direct (`5432`)** -> `DIRECT_URL`.
3. Run locally against your Supabase DB to initialize tables, constraints, triggers, and fleet data:
   ```bash
   npm run db:push
   npm run db:seed
   ```

### Step B — Deploy Backend (`apps/api`) on Vercel
1. Import your Git repository into Vercel as a new project (e.g., `fleetbucket-api`).
2. Set **Root Directory** to `apps/api`.
3. Add Environment Variables:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `CORS_ORIGIN` (set to your frontend Vercel domain, e.g., `https://fleetbucket.vercel.app`)
4. Deploy — NestJS runs serverlessly via `apps/api/api/index.ts` and `apps/api/vercel.json`.

### Step C — Deploy Frontend (`apps/web`) on Vercel
1. Import the same Git repository into Vercel as a second project (e.g., `fleetbucket`).
2. Set **Root Directory** to `apps/web` (Framework Preset: **Next.js**).
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://fleetbucket-api.vercel.app` (your deployed API URL from Step B).
4. Deploy!
