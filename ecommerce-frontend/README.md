# E-CART — MERN E-Commerce Frontend

**Full Stack Development V8 — Module 5 (Full-Stack MERN Integration)**

A production-style React storefront for the E-CART e-commerce API. Built with **React 19 + Vite**,
**React Router v7**, **Redux Toolkit**, **Axios** and **Bootstrap 5**, it consumes the
[`ecommerce-backend`](../ecommerce-backend) Express/MongoDB API for authentication, products,
orders, profiles, analytics and recommendations.

![Stack](https://img.shields.io/badge/React-19-61dafb) ![Router](https://img.shields.io/badge/React_Router-7-ca4245) ![Redux](https://img.shields.io/badge/Redux_Toolkit-2-764abc) ![Vite](https://img.shields.io/badge/Vite-8-646cff)

---

## 1. Features

**Storefront**

- Product catalogue with search, category / price / rating filters, sorting and pagination — all synced to the URL
- Product detail page with stock status, quantity picker, recommendations and admin deep-link to edit
- Persistent Redux cart (localStorage) with stock validation, free-shipping threshold and order summary
- Checkout with validated shipping address, server-computed totals and order placement
- Order history and order detail with status timeline, cancel-eligible orders and automatic restock
- Contact form with client + server validation, honeypot spam field and reference number
- Register / login / logout with JWT auth bootstrapped from localStorage, session-expiry handling
- Profile editor (name, phone, complete address, password) with refreshed JWT on save

**Admin console** (`/admin`, protected by role)

- Live KPI dashboard: revenue, orders, customers, products, low-stock alerts, recent orders
- Product CRUD with modal form, search / category filter and `?edit=<id>` deep link
- Order management: status transitions, filters, detail view and delete
- Contact inbox: read, archive, delete messages
- Analytics & RapidMiner: category/status charts, top products, dataset CSV export and live recommendations

**UX / engineering**

- Fully responsive Bootstrap grid + custom CSS design system, mobile drawer navigation and collapsible filters
- Loading skeletons, empty states, inline validation, accessible modals and toast notifications
- Route-level code splitting (`React.lazy` + `Suspense`) — no bundle-size warnings
- Central Axios instance with `VITE_API_URL`, JWT interceptor and friendly API error messages

---

## 2. Quick start

### Prerequisites

- Node.js 20+ and npm
- The backend running (see [`../ecommerce-backend/README.md`](../ecommerce-backend/README.md))

### Run locally

```bash
cd ecommerce-frontend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run dev                 # http://localhost:5173
```

`.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the backend first (`cd ../ecommerce-backend && npm run dev`). With an empty `MONGO_URI`
it uses an in-memory MongoDB and auto-seeds the demo catalogue — no database setup required.

### Demo accounts

| Role | Email | Password | Use it for |
|---|---|---|---|
| Admin | `admin@ecommerce.com` | `Admin123!` | Product/order management, inbox, analytics |
| Customer | `user@ecommerce.com` | `User123!` | Cart, checkout, orders, profile, recommendations |
| Guest | `guest@ecommerce.com` | `Guest123!` | Browse-only role (checkout disabled) |

The login page has one-click buttons that fill these credentials.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Vite dev server with HMR (port 5173) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build (port 4173) |
| `npm run lint` | Oxlint static analysis |

---

## 3. Project structure

```
ecommerce-frontend/
├── index.html
├── vite.config.js                  # @ alias + dev/preview ports
├── vercel.json                     # Vercel SPA deployment
├── netlify.toml                    # Netlify SPA deployment + cache headers
├── public/_redirects               # Netlify fallback (copied to dist/)
└── src/
    ├── main.jsx                    # React root + Redux Provider + Bootstrap
    ├── App.jsx                     # Route tree, auth bootstrap, lazy pages
    ├── api/axiosInstance.js        # Axios base URL, JWT header, 401 event
    ├── components/                 # Navbar, Footer, ProductCard, Modal, Pagination…
    ├── pages/                      # Home, Products, ProductDetail, Cart, Checkout,
    │   │                           # Orders, OrderDetail, Contact, Login, Register,
    │   │                           # Profile, Forbidden, NotFound
    │   └── admin/                  # AdminLayout, Overview, Products, Orders,
    │                               # Messages, Analytics & RapidMiner
    ├── redux/
    │   ├── store.js                # Store + cart persistence subscription
    │   ├── slices/                 # authSlice, cartSlice, productSlice, orderSlice
    │   └── thunks/                 # auth / product / order async actions
    ├── utils/                      # constants, formatters, validators, toast
    └── index.css                   # Responsive design system
```

### Routes

| Path | Access | Page |
|---|---|---|
| `/` | public | Home (hero, categories, popular products, recommendations) |
| `/products`, `/products/:id` | public | Catalogue and product detail |
| `/cart` | public | Cart |
| `/contact` | public | Contact form |
| `/login`, `/register` | public | Auth |
| `/checkout`, `/profile` | logged in | Checkout, profile |
| `/orders`, `/orders/:id` | user / admin | Order history and detail |
| `/admin` | admin | Dashboard |
| `/admin/products`, `/admin/orders`, `/admin/messages`, `/admin/analytics` | admin | Admin modules |
| `/forbidden`, `*` | public | 403 and 404 pages |

`ProtectedRoute` redirects guests to `/login` with the original location in router state, and
sends signed-in non-admins to `/forbidden`. The matching backend middleware enforces the same rules.

---

## 4. API integration

All calls go through `src/api/axiosInstance.js`:

- Base URL from `VITE_API_URL` (falls back to `http://localhost:5000/api`)
- `Authorization: Bearer <token>` attached from `ecart_token`
- A `401` response dispatches `ecart:auth-expired`, clearing auth state and showing a toast
- Network/server errors are normalized by `getErrorMessage` for inline alerts and toasts

Endpoints used:

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Products | `GET /products` (`search`, `category`, `minPrice`, `maxPrice`, `minRating`, `sort`, `page`, `limit`), `GET/POST/PUT/DELETE /products/:id` |
| Orders | `POST /orders`, `GET /orders/my`, `GET /orders`, `GET /orders/:id`, `PATCH /orders/:id/status`, `PATCH /orders/:id/cancel`, `DELETE /orders/:id` |
| Profile | `GET/PUT /users/profile/me` |
| Analytics | `GET /analytics/recommendations`, `GET /analytics/recommendations/:productId`, `GET /analytics/popular`, `GET /analytics/insights`, `GET /analytics/dataset.csv` |
| Contact | `POST /contact`, `GET /contact` (admin), `PATCH /contact/:id/status`, `DELETE /contact/:id` |

Redux owns global state only: **auth** (user, token, status) and **cart** (items, quantities,
derived totals). Cart lines persist under `ecart_cart`; auth persists under `ecart_token`
and `ecart_user`. Page-level data (product lists, orders, admin tables) is fetched in the
component that renders it, with loading/error states.

---

## 5. Recommendations (RapidMiner integration)

The product detail and home pages call `/api/analytics/recommendations`. The backend scores
products locally with RapidMiner-style features (category affinity, co-purchase patterns,
popularity, rating, price fit) and — when `RAPIDMINER_API_URL` is configured — forwards the same
payload to a deployed RapidMiner scoring service. The admin **Analytics & RapidMiner** page shows
the active engine and offers a one-click CSV export of the interaction dataset used for training.

See [`../ecommerce-backend/README.md` §5](../ecommerce-backend/README.md) for the full
dataset schema, RapidMiner Studio process and deployment steps.

---

## 6. Deployment

The frontend is a static SPA: build it with `npm run build` and host `dist/`. Both Vercel and
Netlify configs are committed, including the rewrite that lets React Router handle deep links
such as `/orders/:id` and `/admin/products`.

### Environment variable

| Key | Example |
|---|---|
| `VITE_API_URL` | `https://ecart-api.onrender.com/api` |

`VITE_*` variables are embedded at build time — set them in the hosting dashboard **before**
building/redeploying. Never point them at `localhost` in production.

### Vercel

1. Push this folder to GitHub.
2. **New Project → Import** the repo; Vercel detects Vite (`vercel.json` sets build/output).
3. Add `VITE_API_URL` under **Settings → Environment Variables**.
4. Deploy. Framework preset: Vite · Build: `npm run build` · Output: `dist`.

### Netlify

1. **Add new site → Import an existing project** and pick the repo.
2. `netlify.toml` supplies build command (`npm run build`), publish directory (`dist`) and the
   `/* → /index.html` redirect. `public/_redirects` provides the same fallback as a backup.
3. Add `VITE_API_URL` under **Site configuration → Environment variables** and deploy.

### Backend (Render + MongoDB Atlas)

1. Create a free **MongoDB Atlas** cluster, database user and network access (`0.0.0.0/0` for a demo).
2. On **Render**, choose **New → Blueprint** and point it at the backend repo. `render.yaml`
   defines the web service, health check (`/api/health`) and env vars.
3. Set `MONGO_URI` (Atlas URI), `CLIENT_URL` (your Vercel/Netlify origin) and optionally the
   RapidMiner keys. Render generates `JWT_SECRET`; `SEED_SAMPLE_DATA=true` seeds the empty
   database on first boot (set it to `false` afterwards).
4. Copy the Render URL into the frontend's `VITE_API_URL` and redeploy the frontend.

### GitHub

```bash
cd ecommerce-frontend
git init
git add .
git commit -m "feat: E-CART MERN storefront (Module 5)"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Commit `.env.example`, never `.env`, `node_modules/` or `dist/`.

### CORS checklist

- Backend `CLIENT_URL` must match the deployed frontend origin (or `*` for a coursework demo).
- Frontend `VITE_API_URL` must include the `/api` prefix.
- Both URLs must be HTTPS in production.

---

## 7. Assignment mapping (Module 5 rubric)

| Requirement | Implementation |
|---|---|
| React Router navigation | `src/App.jsx` route tree, nested admin routes, URL-synced catalogue filters, protected routes |
| Axios API integration | `src/api/axiosInstance.js` + thunks/page calls; loading, error, empty and 401 states |
| Product listing / detail / filter / search | `pages/Products.jsx`, `pages/ProductDetail.jsx`, server-side query params |
| Global cart + auth with React Redux | `redux/slices/cartSlice.js` (persisted) and `authSlice.js` (+ `authThunks`) |
| Responsive UI | Bootstrap 5 grid + custom design system in `index.css`; drawer nav, collapsible filters, mobile checkout |
| Validated contact form | `pages/Contact.jsx`, `utils/validators.js`, mirrored backend validation |
| JWT login/logout tied to API | `Login`, `Register`, `Navbar`, `authThunks`, axios interceptor |
| Recommendation system | Home/ProductDetail calls; admin engine view + dataset export |
| Protected routes & RBAC | `ProtectedRoute` + backend `protect`/`restrictTo` |
| Environment variables | `VITE_API_URL` via `.env` / `.env.example`, hosting configs |
| Deployment & GitHub | `vercel.json`, `netlify.toml`, `public/_redirects`, backend `render.yaml`, this guide |

---

## 8. Build output

```
npm run build
# dist/index.html
# dist/assets/index-*.css           ~298 kB (43.6 kB gzip)
# dist/assets/index-*.js            ~403 kB (126 kB gzip)
# dist/assets/<Page>-*.js          per-route chunks (0.9–10.8 kB)
```

Route-level lazy loading keeps each page chunk small and removes Rollup's 500 kB warning.
