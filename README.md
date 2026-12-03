# Vega Syndicate — Sewing Machines & Spare Parts (MERN Stack)

An industry-ready MERN Stack (**MongoDB, Express, React, Node.js**) enquiry and catalog platform built for **Vega Syndicate** in a **Blue & White** theme.  
Customers browse machines, spare parts, and offers and enquire directly via **WhatsApp, Instagram, Facebook, or the Enquiry Form** (no online ordering/checkout).

## Separate Portals (No Admin Link on Home Page)

- **Customer Website** (`/`): Home, Offers, Products (category/price/search filters), About Us, Reviews (with Add Review), Contact, Enquiry Form, and Customer Login (`/login`, `/register`, `/account`).
- **Admin Portal** (`/admin` / `/admin/login`): Dashboard with monthly enquiry calculation & product-wise enquiry monitoring, Products & Offers CRUD (with photo upload), Expansion Branches & Addresses manager, Enquiries manager, Reviews moderation, and Shop Contact Settings.

## Local Development

```bash
npm run install:all
npm run dev:server
npm run dev:client
```

Run tests & production frontend build:
```bash
npm test
npm --prefix client run build
```

## Deploying Backend (Render) & Frontend (Netlify)

### 1. Push to GitHub / Git
`server/.env` is ignored by `.gitignore` so your MongoDB connection string and secrets are never committed.

### 2. Deploy Backend on Render (`server/`)
- Create a **New Web Service** on [Render](https://render.com) (or use the included `render.yaml` Blueprint):
  - **Root Directory**: `server`
  - **Build Command**: `npm install`
  - **Start Command**: `npm start`
  - **Health Check Path**: `/api/health`
- Add Environment Variables on Render:
  - `NODE_ENV=production`
  - `USE_IN_MEMORY_DB=false`
  - `MONGODB_URI=<your MongoDB Atlas connection string>`
  - `JWT_SECRET=<long random secret>`
  - `CLIENT_ORIGIN=https://<your-site>.netlify.app`
  - `ADMIN_EMAIL=admin@vegasyndicate.com`
  - `ADMIN_PASSWORD=<strong admin password>`

### 3. Deploy Frontend on Netlify (`client/`)
- Connect your Git repo on [Netlify](https://app.netlify.com) (`netlify.toml` at the repo root auto-configures `base = "client"`, `command = "npm run build"`, `publish = "dist"`, and SPA redirects).
- Add Environment Variable on Netlify:
  - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
- Trigger a deploy on Netlify, then ensure `CLIENT_ORIGIN` on Render matches your live `https://<your-site>.netlify.app` URL.
