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
| After lazy loading (`React.lazy`) | `343.04 kB` (gzip: `111.14 kB`) | `6.78 kB` (gzip: `2.04 kB`) |

---

## Task 3: Richardson Maturity Model Assessment

**Level Reached: Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**

The API exposes distinct noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/my`) manipulated via standard HTTP verbs (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON payloads without HATEOAS hypermedia control links (`_links`).

---

## Task 5: In-Memory Caching Response-Time Evidence

Measured in Postman for `GET /api/v1/hubs` (`X-Cache: MISS` vs `X-Cache: HIT`, 60-second TTL):

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | _17 ms_ | _6 ms_ |
| Run 2 | _16 ms_ | _6 ms_ |
| Run 3 | _22 ms_ | _4 ms_ |
| **Average** | **_18.33 ms_** | **_5.33 ms_** |

**Interpretation:** Cache `HIT` requests are significantly faster than cache `MISS` requests because `node-cache` serves the hub list directly from in-process RAM, bypassing MongoDB query execution, network round-trips, and Mongoose document hydration.

---

## Task 5: Multi-Instance Scaling Analysis

With 3 backend instances behind a load balancer, each process has isolated memory: `node-cache` leads to inconsistent/stale reads because invalidating `'hubs:all'` on Instance 1 leaves Instances 2 and 3 serving outdated hubs until their 60s TTL expires, while the in-process `EventEmitter` only fires inside the originating instance (events are lost if that instance crashes and cannot be offloaded to dedicated workers). To restore **stateless service design**, replace `node-cache` with a centralized distributed cache such as **Redis**, and replace the in-process `EventEmitter` with an external message broker/queue such as **Redis Pub/Sub**, **RabbitMQ**, or **Kafka**. This externalizes both cache and event state out of Node.js worker memory so any instance can handle any request identically and scale horizontally.
