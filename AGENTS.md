You are working on Vehicle Repair Shop, a MERN multi-branch vehicle repair management system.

## Product
Central platform for bookings, work orders, inventory, invoices/Stripe payments, payroll, attendance, and post-service ratings. Shop hours for slots: 09:00–17:30 Asia/Colombo (+05:30). REST is source of truth; Socket.IO only notifies clients to refetch.

Roles (JWT payload `{ id, role }`, Bearer token):
- Customer — book, pay, feedback
- Staff — assigned jobs, clock in/out, payslips
- BranchManager — own-branch ops
- SuperAdmin — all branches/regions

Scope: SuperAdmin all; Manager own branch; Staff own; Customer own bookings/vehicles.

## Stack
- Server: Express 5, MongoDB/Mongoose, JWT, bcryptjs, Socket.IO, Stripe. Port 5000. CORS `CLIENT_URL` (http://localhost:5173).
- Client: Vite + React 19 + React Router 7. Tailwind v4 (`@tailwindcss/vite`). Phosphor icons. API base `VITE_API_BASE_URL` or http://localhost:5000.
- Auth UI: AuthContext, ProtectedRoute, RoleRoute, AppShell. Home paths: /customer /staff /manager /admin.

## Run
MongoDB local. `server/.env` and `client/.env`. `cd server && npm run dev`. `cd client && npm run dev`. Seed: `cd server && npm run seed`. Password SeedPass123! for admin@ / manager@ / staff@ / customer@seed.local.

## Working rules
- ROADMAP.md is what not how. Small tasks; verify before next.
- Match existing lean style. Do not rewrite architecture.
- Prefer UI-only changes unless asked for API.
- Do not commit secrets. Stripe can stay unconfigured.
- Logout before switching seed roles (stale user.role races RoleRoute).

## Server tree
Vehicle Repair Shop/
  PRD.md ROADMAP.md README.md .cursorrules
  server/
    src/index.js              # http server + attachIo + routes
    src/config/db.js
    src/middleware/auth.js    # requireAuth, requireRole
    src/utils/branchAccess.js password.js user.js
    src/realtime/io.js        # JWT handshake; rooms user:/branch:/admin; emitChange
    src/models/               # User Branch Vehicle ServiceType Booking WorkOrder
                              # Attendance InventoryItem Invoice Payment Payslip Feedback
    src/routes/               # auth me users branches bookings slots services vehicles
                              # attendance inventory invoices payments payroll feedback
                              # stripeWebhook (raw body BEFORE json)
    src/scripts/seed.js
  client/
    index.html
    vite.config.js
    src/main.jsx App.jsx App.css index.css config.js
    src/auth/AuthContext.jsx homePath.js
    src/realtime/SocketContext.jsx useRealtime.js
    src/lib/utils.js          # cn()
    src/components/AppShell.jsx ProtectedRoute.jsx RoleRoute.jsx
    src/components/ui/button.jsx badge.jsx
    src/components/shop/PageHeader.jsx ShopTable.jsx JobSheet.jsx EmptyNote.jsx
    src/pages/                # *HomePage, Login/Register, BookingWizard, lists/details
                              # Branch*, Staff*, Jobs*, Inventory, Invoice*, Payroll,
                              # Feedback*, Attendance, PaySuccess/Cancel

## API conventions
- Prefix /api. requireAuth unless login/register/webhook.
- JSON `{ message }` on errors. 401/403/409 as appropriate. Overlap booking = 409.
- GET /api/slots?branch&date&service — generate slots; skip past starts; last job must end by 17:30 +05:30.
- POST/reschedule booking rejects past slot starts.
- Socket events: `{domain}.changed` (booking, branch, invoice, payroll, feedback, inventory, attendance, user, …). Client useRealtime(events, load).

## Client UI
- AppShell `data-role` dialects: Customer Service desk (paper), Staff The bay (dark), BranchManager Branch office (clipboard), SuperAdmin Pit lane (zinc/gold).
- Tokens: WallWash #EEF1EC, PitAsphalt #2A2D28, NightInk #161815, SafetyMark #C9A227, StampRed #9C2B2B, TubeGreen #4F6B52.
- Type: Cabinet Grotesk headings, Satoshi body. Double-bezel `.bezel` / `.bezel-inner`. Motion cubic-bezier(0.16,1,0.3,1); respect reduced-motion.
- Keep fetch/useRealtime/derived stats when restyling.

## Do not
- Invent new roles or skip branchAccess.
- Put Stripe webhook behind express.json().
- Treat Socket.IO as data store.
- Use Inter/purple SaaS cards or change API contracts without being asked.
