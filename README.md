# SwiftParcel — Courier Booking & Tracking System

Full-stack MERN application built for the **ITUE301 Open-Book Practical Exam (Set A)**.

## Project Structure

```text
swift-parcel/
├── backend/         # Express REST API, Mongoose models, JWT auth, caching & events
├── frontend/        # Vite + React + Tailwind CSS client application
├── .env.example     # Reference environment variables
├── .gitignore
└── README.md
```

## Setup & Run Instructions

### 1. MongoDB
Ensure a local MongoDB instance (`mongod`) or MongoDB Atlas cluster is running and obtain the connection string.

### 2. Backend (`/backend`)
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, and PORT (default: 5000)
npm install
npm run seed   # Seeds 4 hubs (including 1 non-operational hub) and test accounts
npm start      # Starts the API using `node server.js`
```

### 3. Frontend (`/frontend`)
```bash
cd frontend
cp .env.example .env
# Edit .env if your API URL differs from http://localhost:5000/api/v1
npm install
npm run dev
```

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`) before and after code-splitting `AgentPanel` using `React.lazy` + `Suspense`:

| Build Variant | Main JS Bundle Size | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (static import) | `343.37 kB` (gzip: `110.91 kB`) | None (bundled in main chunk) |
| After lazy loading (`React.lazy`) | `342.94 kB` (gzip: `111.10 kB`) | `1.86 kB` (gzip: `0.73 kB`) |

---

## Task 3: Richardson Maturity Model Assessment

**Level Reached: Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**

The API exposes distinct noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/my`) manipulated via standard HTTP verbs (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON payloads without HATEOAS hypermedia control links (`_links`).
