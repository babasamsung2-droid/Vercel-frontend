# Wallet Portal (Node/Express + SQLite + React/Vite + Tailwind)

पूर्ण स्टैक वॉलेट पोर्टल एप्लिकेशन:
- Backend: Node.js 18+, Express, SQLite (sqlite3 + sqlite), JWT (jsonwebtoken), bcryptjs, zod, cors, dotenv, nodemon
- Frontend: React 18+ (Vite), Tailwind CSS, react-router-dom

Features:
- User registration/login (JWT)
- Referral system with signup bonus (SIGNUP_BONUS) + referrer earnings (REFERRER_EARN)
- Products listing (public), investments, withdraw requests
- Admin dashboard APIs to manage users, products (CRUD), investments, withdraw approvals
- Zod validation, unified errors, CORS, DB migrations + seed (default products)

## Requirements

- Node.js >= 18
- npm

## Project Structure

```
.
├─ server/
│  ├─ .env.example
│  ├─ .env               # local dev env (created by setup)
│  ├─ package.json
│  └─ src/
│     ├─ app.js
│     ├─ db.js
│     ├─ config/constants.js
│     ├─ middleware/auth.js
│     ├─ utils/generateRefCode.js
│     ├─ validation/
│     │  ├─ helpers.js
│     │  ├─ authSchemas.js
│     │  ├─ productSchemas.js
│     │  ├─ investmentSchemas.js
│     │  └─ withdrawSchemas.js
│     └─ routes/
│        ├─ public/
│        │  ├─ health.js
│        │  ├─ auth.js
│        │  └─ products.js
│        ├─ authenticated/
│        │  ├─ users.js
│        │  ├─ investments.js
│        │  ├─ withdraws.js
│        │  └─ my.js
│        └─ admin/
│           ├─ users.js
│           ├─ investments.js
│           ├─ withdraws.js
│           └─ products.js
└─ client/
   ├─ .env.example
   ├─ .env               # local dev env (created by setup)
   ├─ package.json
   ├─ vite.config.js
   ├─ tailwind.config.js
   ├─ postcss.config.js
   └─ src/
      ├─ main.jsx
      ├─ App.jsx
      ├─ index.css
      ├─ lib/
      │  ├─ api.js
      │  └─ auth.js
      ├─ components/
      │  ├─ Button.jsx
      │  ├─ Input.jsx
      │  └─ ProtectedRoute.jsx
      └─ pages/
         ├─ Login.jsx
         ├─ Register.jsx
         ├─ UserDashboard.jsx
         └─ AdminDashboard.jsx
```

## Environment

Server `.env`:
```
PORT=4000
JWT_SECRET=replace_with_a_secure_random_string
NODE_ENV=development
SERVE_STATIC=0
# BCRYPT_SALT_ROUNDS=10
# Optional: override bonuses
# SIGNUP_BONUS=100
# REFERRER_EARN=150
# CORS_ORIGINS=http://localhost:5173
```

Client `.env`:
```
VITE_API_BASE=http://localhost:4000/api
```

## Getting Started (Local Dev)

1) Install and run Server

```
cd server
npm install
# edit .env (or use provided .env which has dev defaults)
npm run dev
```

On start, server auto-runs DB migrate + seed:
- Tables: users, products, investments, withdraw_requests
- Seeds: Starter Plan (500), Growth Plan (1500)
- Health endpoint: GET http://localhost:4000/api/health

2) Install and run Client

```
cd client
npm install
# ensure client/.env has VITE_API_BASE=http://localhost:4000/api
npm run dev
```

Vite dev server: http://localhost:5173

## API Overview

Public:
- GET /api/health -> { ok: true, ts }
- POST /api/auth/register { name, email, password, referralCode? } -> { success: true }
- POST /api/auth/login { email, password } -> { token }
- GET /api/products -> public products (available=1)

Authenticated (Authorization: Bearer):
- GET /api/users/me -> user profile
- POST /api/investments { productId, amount } -> { success: true }
- GET /api/my/investments -> list of investments (with product names)
- POST /api/withdraws { amount } -> { success: true }
- GET /api/my/withdraws -> list of withdraw requests

Admin (Authorization: Bearer admin):
- GET /api/admin/users
- GET /api/admin/investments
- GET /api/admin/withdraws
- PATCH /api/admin/withdraws/:id { status } -> approve/reject
- GET /api/admin/products
- POST /api/admin/products { name, description?, price, available? } -> { success: true }
- PATCH /api/admin/products/:id { name?, description?, price?, available? } -> { success: true }

## Business Rules

- First registered account becomes admin (isAdmin=1).
- Referral (optional on register):
  - New user: SIGNUP_BONUS added to starting balance, signupBonusApplied=1, referredBy=referrer email
  - Referrer: balance += REFERRER_EARN, referralCount += 1, referEarnTotal += REFERRER_EARN
- Investments do not affect balance for MVP.
- JWT 7d, HS256.

## Testing (with curl)

Health:
```
curl http://localhost:4000/api/health
```

Register (first user becomes admin):
```
curl -X POST -H "Content-Type: application/json" \
  -d "{\"name\":\"Admin\",\"email\":\"admin@example.com\",\"password\":\"pass1234\"}" \
  http://localhost:4000/api/auth/register
```

Login:
```
curl -s -X POST -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"pass1234\"}" \
  http://localhost:4000/api/auth/login
```

Use token for protected routes:
```
TOKEN=...  # paste token from login
curl -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/users/me
```

## Frontend Flows

- Login: saves token to localStorage; fetches /users/me and redirects to /admin if isAdmin else /dashboard.
- Register: supports optional referral code.
- User Dashboard: profile data, products list + invest form, list of investments, withdraw request form + my withdraws.
- Admin Dashboard: tabs for Users, Products (list/create/edit/available), Investments, Withdraws (approve/reject).

## Production

Option A: Serve separately
- Deploy server (Render), configure CORS to allow client origin.
- Deploy client (Vercel/Netlify) with VITE_API_BASE pointing to server URL.

Option B: Serve SPA from server
- Build client: `cd client && npm run build`
- Copy dist into server and set `SERVE_STATIC=1` and `NODE_ENV=production`; server will serve SPA fallback.

## Security

- Passwords hashed with bcryptjs (10 rounds).
- JWT secret via env; do not log secrets.
- Zod validation to sanitize inputs.
- CORS restricted in production.

## Notes

- DB file: server/data.sqlite3
- You can reset by deleting the DB file and restarting the server (it will migrate/seed again).

## Deployment Quickstart

Backend (Server API - recommended Render)
- Reason: Vercel serverless is not suitable for SQLite persistence (ephemeral filesystem). Use Render/Railway/Fly for a persistent filesystem.
- Steps (Render example):
  1) Create a new Web Service from this repository, set root directory to server
  2) Build command: npm install
  3) Start command: npm start
  4) Environment variables:
     - PORT=4000
     - NODE_ENV=production
     - JWT_SECRET=replace_with_a_secure_random_string
     - SERVE_STATIC=0
     - Optional: SIGNUP_BONUS, REFERRER_EARN, CORS_ORIGINS=https://your-frontend-domain
  5) After deploy, note your server URL, e.g. https://your-api.onrender.com

Frontend (Client SPA - Vercel/Netlify)
- Steps (Vercel example):
  1) Create a new project from this repository, set root directory to client
  2) Build command: npm run build
  3) Output directory: dist
  4) Environment variables:
     - VITE_API_BASE=https://your-api-host/api
  5) Redeploy and verify routes /login, /register, /dashboard, /admin

Important Notes
- If you still deploy the server on Vercel functions, SQLite DB will not persist. Use an external DB or a host with persistent storage.
- CORS: In production, set CORS_ORIGINS on the server to your client origin(s) if you want strict origins. Leaving it empty allows same-origin or all by default per code path.

## License

MIT
