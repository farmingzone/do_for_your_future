# Helpdesk Ticketing System (MVP)

A modern Helpdesk Ticketing System with role-based access, SLA tracking, and an interactive dashboard.

## 🚀 Quick Start Guide

### 1. Backend Setup
The backend is built with FastAPI and SQLite.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Initialize and seed the database with sample data:
   ```bash
   python seed.py
   ```
4. Start the backend server:
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend will be available at `http://localhost:8000`.

---

### 2. Frontend Setup
The frontend is built with React, Vite, and Tailwind CSS.

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.

---

### 🔑 Test Credentials
Use the following accounts to test different roles:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `password123` |
| **Agent** | `agent1@example.com` | `password123` |
| **User** | `user1@example.com` | `password123` |

## 🛠️ Tech Stack
- **Frontend**: React (TypeScript), Vite, Tailwind CSS, Recharts, Lucide React.
- **Backend**: FastAPI, SQLAlchemy, SQLite, JWT (OAuth2).
- **Core Features**: Dashboard metrics, Ticket lifecycle management, Audit history, Comments.
