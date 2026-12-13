# Vehicle Repair Shop

MERN app for a multi-branch repair shop: bookings, work orders, inventory, invoices, payroll, and ratings.

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`)

## Install

```bash
cd server
npm install

cd ../client
npm install
```

## Environment

Copy examples and fill in real values. Do not commit `.env`.

**Server** (`server/.env` from `server/.env.example`):

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | Vite origin for CORS (`http://localhost:5173`) |
| `MONGODB_URI` | Mongo connection string |
| `JWT_SECRET` | Long random string for JWTs |
| `STRIPE_SECRET_KEY` | Stripe test secret (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (`whsec_...`) |

**Client** (`client/.env` from `client/.env.example`):

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API origin (`http://localhost:5000`) |

## Seed

From `server/`:

```bash
npm run seed
```

Creates Western (Colombo) and Central (Kandy) branches, services, and demo users. Password for all seed accounts: **`SeedPass123!`**

| Email | Role |
|---|---|
| `admin@seed.local` | Super Admin |
| `manager@seed.local` | Branch Manager (Colombo) |
| `staff@seed.local` | Staff (Colombo) |
| `customer@seed.local` | Customer |

## Run locally

Terminal 1 — API:

```bash
cd server
npm run dev
```

`GET http://localhost:5000/api/health` should return `{ "status": "ok", "port": 5000 }`.

Terminal 2 — client:

```bash
cd client
npm run dev
```

Open `http://localhost:5173/login`.

## Real-time (Socket.IO)

Sockets share the API port (`5000`). After login the client sends the same JWT in `handshake.auth.token`. Unauthorized connections are rejected. Open pages refetch on domain events (`booking.changed`, `inventory.changed`, and so on); REST remains the source of truth.

## Stripe (test)

Live Checkout is optional until keys are valid.

1. Put `sk_test_...` in `STRIPE_SECRET_KEY`.
2. Stripe Dashboard → Developers → Webhooks (or Stripe CLI) → endpoint `http://localhost:5000/api/webhooks/stripe` for `checkout.session.completed`.
3. Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
4. Unpaid invoices: customer **Pay** → Stripe Checkout → `/pay/success`.

Without valid keys, invoice Pay fails; the rest of the app still runs.

## Production build smoke (local)

```bash
cd client
npm run build
npm run preview
```

API:

```bash
cd server
set NODE_ENV=production
npm start
```

On Unix: `NODE_ENV=production npm start`. Confirm `/api/health` and login still work.

## Security checklist (Milestone 21)

- [x] Mutating routes use `requireAuth` + `requireRole` (customers cannot clock, assign, payroll, or create branches)
- [x] Branch-scoped managers cannot access other branches (`canAccessBranch`)
- [x] Stripe webhook verifies `stripe-signature` (`constructEvent`); invalid signature → 400
- [x] Secrets live in `.env` (gitignored); examples use placeholders only
- [x] User JSON uses `toPublicUser` / `-passwordHash` (no hash in login or user list)

## Demo notes

- Logout before switching roles; leftover `user.role` can bounce Super Admin to `/customer`.
- Feedback is one per completed booking.
- Payroll drafts need clocked hours in the `from`/`to` range (open shifts with no clock-out are skipped).
