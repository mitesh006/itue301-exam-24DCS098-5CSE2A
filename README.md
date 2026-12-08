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
npm start
```

### 3. Frontend (`/frontend`)
```bash
cd frontend
cp .env.example .env
# Edit .env if your API URL differs from http://localhost:5000/api/v1
npm install
npm run dev
```
