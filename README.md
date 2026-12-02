# MedicoHub

Full-stack doctor directory and appointment booking (React + Vite, Express, MongoDB, Cloudinary for admin uploads, JWT auth).

## Prerequisites

- Node.js 18+
- Docker (optional, for local MongoDB)

## 1. MongoDB

**Option A — Docker (recommended for local dev)**

From the project root:

```bash
docker compose up -d
```

Use in `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
```

**Option B — MongoDB Atlas**

Set `MONGODB_URI` to your connection string. If the URL has no database name, the app uses `medicohub`.

## 2. Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

- `MONGODB_URI` — see above  
- `JWT_SECRET` — long random string (required)  
- `CLOUDINARY_*` — only if you use **Admin → add doctor** with image upload  
- `ADMIN_API_KEY` — optional; if set, `POST /api/admin/add-doctor` requires header `x-admin-key: <value>`

Install and seed doctors (first time):

```bash
npm install
npm run seed
npm start
```

API default: [http://localhost:4000](http://localhost:4000)

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` to port `4000`.

If the API is down, the UI falls back to **sample doctors** from `src/assets/assets.js` (browse only; booking and login need the server).

## Main API routes

| Method | Path | Notes |
|--------|------|--------|
| GET | `/api/doctor/list` | Public doctors |
| GET | `/api/doctor/:id` | Single doctor |
| POST | `/api/user/register` | Body: `name`, `email`, `password` |
| POST | `/api/user/login` | Body: `email`, `password` |
| GET | `/api/user/profile` | `Authorization: Bearer <token>` |
| PUT | `/api/user/update-profile` | Auth |
| POST | `/api/user/book-appointment` | Auth; `docId`, `slotDate` (ms), `slotTime` |
| GET | `/api/user/appointments` | Auth |
| POST | `/api/user/cancel-appointment` | Auth; `appointmentId` |
| POST | `/api/admin/add-doctor` | Multipart `image` + doctor fields; optional `x-admin-key` |

## Troubleshooting

- **`querySrv ENOTFOUND` (Atlas)** — DNS/network issue; try another network, VPN off, or use Docker Mongo locally.  
- **Empty doctor list** — run `npm run seed` in `backend` after Mongo is up.  
- **Booking fails** — ensure you are not in demo mode (backend must be running and doctors loaded from API).
