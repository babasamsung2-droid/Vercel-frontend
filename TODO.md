# Wallet Portal – कार्य योजना (TODO)

यह फाइल पूरे प्रोजेक्ट (Node/Express + SQLite + React/Vite + Tailwind) की स्टेप-बाय-स्टेप सूची रखती है। मैं हर चरण पूरा होने पर इस फाइल को अपडेट करूँगा।

## 0) प्रारम्भिक सेटअप
- [ ] रूट स्ट्रक्चर बनाना: `server/`, `client/`, `README.md`, `.gitignore`
- [ ] Git init (यदि आवश्यक हो)
- [ ] रूट README में बेसिक निर्देश

## 1) बैकएंड (server) – स्कैफोल्डिंग और डिपेंडेंसी
- [ ] `server/package.json` इनिशियलाइज़
- [ ] डिपेंडेंसी इंस्टाल:
  - [ ] प्रोड: `express`, `sqlite3`, `sqlite`, `jsonwebtoken`, `bcryptjs`, `zod`, `cors`, `dotenv`
  - [ ] देव: `nodemon` (वैकल्पिक: `helmet`, `morgan`)
- [ ] स्क्रिप्ट्स:
  - [ ] `"dev": "nodemon src/app.js"`
  - [ ] `"start": "node src/app.js"`
  - [ ] `"migrate": "node src/db.js migrate"`
  - [ ] `"seed": "node src/db.js seed"`
- [ ] `.env.example` (PORT=4000, JWT_SECRET=..., NODE_ENV=development, SERVE_STATIC=0)

## 2) बैकएंड – फाइल स्ट्रक्चर
- [ ] `server/src/app.js` (Express app, CORS, JSON parser, रूट्स, एरर हैंडलर, SERVE_STATIC पर स्टैटिक सर्विंग, स्टार्ट पर migrate/seed)
- [ ] `server/src/db.js` (SQLite कनेक्शन, migrate(), seed())
- [ ] `server/src/config/constants.js` (SIGNUP_BONUS=100, REFERRER_EARN=150)
- [ ] `server/src/middleware/auth.js` (authRequired, adminRequired)
- [ ] `server/src/utils/generateRefCode.js` (8-चर अपरकेस अल्फ़ान्यूमेरिक)
- [ ] `server/src/validation/authSchemas.js` (register/login zod)
- [ ] `server/src/validation/productSchemas.js` (create/update zod)
- [ ] `server/src/validation/investmentSchemas.js` (invest zod)
- [ ] `server/src/validation/withdrawSchemas.js` (withdraw request/update zod)

## 3) बैकएंड – रूट्स (API)
- [ ] Public:
  - [ ] `GET /api/health`
  - [ ] `POST /api/auth/register` (referral logic, first user isAdmin=1)
  - [ ] `POST /api/auth/login`
  - [ ] `GET /api/products` (available=1)
- [ ] Authenticated:
  - [ ] `GET /api/users/me`
  - [ ] `POST /api/investments`
  - [ ] `GET /api/my/investments`
  - [ ] `POST /api/withdraws`
  - [ ] `GET /api/my/withdraws`
- [ ] Admin:
  - [ ] `GET /api/admin/users`
  - [ ] `GET /api/admin/investments`
  - [ ] `GET /api/admin/withdraws`
  - [ ] `PATCH /api/admin/withdraws/:id` (status: pending|approved|rejected)
  - [ ] `GET /api/admin/products`
  - [ ] `POST /api/admin/products`
  - [ ] `PATCH /api/admin/products/:id`

## 4) बैकएंड – बिजनेस रूल्स और सिक्योरिटी
- [ ] पासवर्ड हैशिंग `bcryptjs` (saltRounds=10)
- [ ] JWT 7d (HS256) with `JWT_SECRET` (env से)
- [ ] zod वैलिडेशन (400 पर स्पष्ट मैसेज)
- [ ] Responses में कभी भी `passwordHash` न लौटाएं
- [ ] CORS (डेव: http://localhost:5173, प्रोड: रिस्ट्रिक्ट)
- [ ] एरर हैंडलिंग और यूनिफ़ॉर्म JSON एरर फॉर्मेट

## 5) डेटाबेस (SQLite)
- [ ] स्कीमा टेबल्स:
  - [ ] users
  - [ ] products
  - [ ] investments
  - [ ] withdraw_requests
- [ ] `migrate()` में CREATE TABLEs
- [ ] `seed()` में डिफ़ॉल्ट प्रोडक्ट्स:
  - [ ] Starter Plan (500)
  - [ ] Growth Plan (1500)

## 6) फ्रंटएंड (client) – स्कैफोल्डिंग और डिपेंडेंसी
- [ ] Vite + React इनिशियलाइज़
- [ ] Tailwind सेटअप (tailwind.config.js, postcss.config.js, index.css)
- [ ] डिपेंडेंसी: `react-router-dom`
- [ ] `.env.example` (VITE_API_BASE=http://localhost:4000/api)
- [ ] NPM स्क्रिप्ट्स: `dev`, `build`, `preview`

## 7) फ्रंटएंड – स्ट्रक्चर
- [ ] `src/lib/api.js` (apiGet, apiPost, apiPatch + Authorization header + error handling)
- [ ] `src/lib/auth.js` (token storage, getMe, logout helpers)
- [ ] Components:
  - [ ] Button
  - [ ] Input
  - [ ] Modal
  - [ ] Table
  - [ ] Toast
  - [ ] Spinner
  - [ ] Card
- [ ] Pages:
  - [ ] Login.jsx
  - [ ] Register.jsx
  - [ ] UserDashboard.jsx
    - [ ] प्रोफाइल सारांश (name, email, balance, refCode, referredBy, referral stats)
    - [ ] Products list + Invest modal/form
    - [ ] My Investments table
    - [ ] Withdraw form + My Withdraws table
  - [ ] AdminDashboard.jsx (Tabs)
    - [ ] Users तालिका
    - [ ] Products (list + create + edit/available toggle)
    - [ ] Investments सूची
    - [ ] Withdraws सूची + approve/reject
- [ ] Routing/Guards:
  - [ ] Public routes: /login, /register
  - [ ] Protected user: /dashboard
  - [ ] Protected admin: /admin
  - [ ] Guard: token + isAdmin चेक (/users/me)

## 8) इंटीग्रेशन
- [ ] CORS / Env बेस URLs सही
- [ ] LocalStorage token हैंडलिंग
- [ ] Token expiry (401) पर लॉगिन रीडायरेक्ट
- [ ] Loading states, disabled buttons during requests
- [ ] Success/Error toasts

## 9) सर्विंग और डिप्लॉय विकल्प
- [ ] SERVE_STATIC=1 पर server से SPA serve (client/dist)
- [ ] अलग डिप्लॉय: API (Render) + Client (Vercel/Netlify)
- [ ] Env override डॉक्यूमेंट

## 10) टेस्टिंग (क्रिटिकल पाथ)
- [ ] curl से API वेरिफिकेशन:
  - [ ] health, register, login, products, me, invest, my investments, withdraws, admin lists, admin patch
- [ ] फ्रंटएंड E2E मैनुअल:
  - [ ] Register → Login → Dashboard flows
  - [ ] Admin actions
  - [ ] Protected routes access checks
  - [ ] Error cases (invalid referral, wrong password, invalid amounts)

## 11) डॉक्यूमेंटेशन
- [ ] Root `README.md` (सेटअप, रन कमांड्स, env config, migrate/seed)
- [ ] `server/.env.example` और `client/.env.example` फाइनलाइज़

---

प्रगति लॉग:
- [x] प्रारम्भिक TODO तैयार (यह फाइल)
- [x] स्कैफोल्डिंग शुरू
- [x] बैकएंड स्कैफोल्ड, रूट्स, वैलिडेशन, DB migrate/seed कम्प्लीट
- [x] क्लाइंट स्कैफोल्ड, Tailwind सेटअप, राउटिंग, पेजेज़ (Login/Register/Dashboard/Admin)

नोट:
- सर्वर पोर्ट: 4000
- क्लाइंट dev: 5173
- VITE_API_BASE: http://localhost:4000/api
- बिजनेस कॉन्स्टेंट्स: SIGNUP_BONUS=100, REFERRER_EARN=150

मैं अगले चरण में server और client स्कैफोल्ड करूँगा, डिपेंडेंसी इंस्टॉल करूँगा, फिर बैकएंड API और फ्रंटएंड पेजेज़ इम्प्लीमेंट करूँगा।

## Cleanup Pass 1 - Completed
- Validation DRY:
  - authSchemas.js अब shared parseBody को re-export करता है (helpers.js से)
  - productSchemas.js, investmentSchemas.js, withdrawSchemas.js में भी parseBody re-export और usage standard
- Numeric coercion:
  - productSchemas: price -> z.coerce.number()
  - investmentSchemas: productId, amount -> z.coerce.number()
  - withdrawSchemas: amount पहले से z.coerce.number()
- Security/config:
  - server/src/config/constants.js: BCRYPT_SALT_ROUNDS env configurable (default 10)
  - server/src/routes/public/auth.js: bcrypt.hash अब BCRYPT_SALT_ROUNDS का उपयोग
  - server/src/app.js: स्टार्टअप पर JWT_SECRET missing होने पर fail-fast
- Database:
  - server/src/db.js: Frequent queries के लिए indexes add किए (users.email, users.refCode, products.available, investments.userId/productId, withdraw_requests.userId/status)
- Environment/Docs:
  - server/.env.example बनाया
  - client/.env.example बनाया
  - README.md अपडेट (BCRYPT_SALT_ROUNDS डॉक्यूमेंटेड)
- Repo hygiene:
  - Root dependency duplication नहीं (server/package.json और client/package.json अलग-अलग manage करेंगे)
  - .gitignore पहले से sqlite DB, env files, node_modules, dist ignore करता है

Pending (awaiting approval before any destructive change):
- Unused files deletion: वर्तमान code graph में कोई स्पष्ट dead/unused module नहीं दिखा; अगर आप specific files बताएं तो remove कर दूँगा।
- Additional hardening: helmet, rate limiting, आदि (यदि जरूरी हो तो बाद में add करेंगे)।
