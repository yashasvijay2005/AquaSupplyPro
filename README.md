# 🌊 AquaSupply Pro

**Packaged Drinking Water Distribution & Billing Management System**

A complete SaaS web application for managing packaged drinking water distribution — customers, products, inventory, orders, billing, payments, analytics, and reports.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS, Shadcn UI, Recharts |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Auth | JWT + bcrypt |
| PDF | PDFKit |
| Export | CSV, Excel (xlsx) |
| PWA | Service Worker + manifest.json |

## Quick Start

### 1. Database Setup

```bash
# Create the database and tables
mysql -u root -p < database/schema.sql

# Load sample data (includes admin user)
mysql -u root -p < database/seed.sql
```

### 2. Configure Environment

Edit `.env` in the project root:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=aquasupply_pro
JWT_SECRET=your_secret_key
PORT=5000
```

### 3. Install Dependencies

```bash
npm run install:all
```

### 4. Start Development Server

```bash
npm run dev
```

This starts both:
- **Backend API** → http://localhost:5000
- **Frontend** → http://localhost:5173

### 5. Login

- **Username:** `admin`
- **Password:** `admin123`

## Features

- ✅ **Dashboard** — Sales stats, charts, low stock alerts
- ✅ **Customer Management** — CRUD, profiles, outstanding balance
- ✅ **Product Management** — CRUD, stock tracking, low stock alerts
- ✅ **Order/Delivery System** — Auto-billing, stock reduction
- ✅ **Invoice System** — View, print, PDF download
- ✅ **Payment Management** — Cash, UPI, bank transfer, cheque
- ✅ **Reports** — Daily, monthly, outstanding, product sales
- ✅ **Analytics** — Revenue trends, top products/customers charts
- ✅ **CSV/Excel Export** — All reports exportable
- ✅ **WhatsApp Billing** — Send invoice summary via WhatsApp
- ✅ **Mobile Responsive** — Collapsible sidebar, touch-friendly
- ✅ **PWA** — Add to Home Screen, offline caching
- ✅ **Global Search** — Search across customers, orders, products

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/login` | Authenticate user |
| GET | `/api/dashboard` | Dashboard stats |
| GET/POST | `/api/customers` | List/Create customers |
| PUT/DELETE | `/api/customers/:id` | Update/Delete customer |
| GET/POST | `/api/products` | List/Create products |
| POST | `/api/products/:id/add-stock` | Add stock |
| GET/POST | `/api/orders` | List/Create orders |
| GET/POST | `/api/payments` | List/Create payments |
| GET | `/api/reports/daily` | Daily sales report |
| GET | `/api/reports/monthly` | Monthly sales report |
| GET | `/api/reports/outstanding` | Outstanding report |
| GET | `/api/invoices/:id/pdf` | Download invoice PDF |

## Production Deployment

```bash
# Build frontend
cd frontend && npm run build

# The built files will be in frontend/dist/
# Serve with nginx or express static middleware

# Start backend
cd backend && npm start
```

## Project Structure

```
aquasuply/
├── backend/
│   ├── config/          # DB connection, env config
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth, validation, error handling
│   ├── models/          # Database queries
│   ├── routes/          # API routes
│   ├── services/        # Invoice PDF service
│   └── server.js        # Express entry point
├── frontend/
│   ├── public/          # PWA manifest, service worker, favicon
│   └── src/
│       ├── components/  # Shadcn UI components
│       ├── hooks/       # Auth context/hooks
│       ├── layouts/     # Dashboard layout
│       ├── pages/       # All page components
│       ├── services/    # API client
│       └── App.jsx      # Router
├── database/
│   ├── schema.sql       # Database schema
│   └── seed.sql         # Sample data
├── .env                 # Environment variables
└── package.json         # Root scripts
```
