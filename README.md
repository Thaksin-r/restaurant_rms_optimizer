# Restaurant RMS — Full-Stack Web Application & Optimization System

A modern, production-ready Restaurant Management System transformed from a legacy Python terminal application into an enterprise-grade full-stack architecture featuring Next.js 15, FastAPI, MySQL, WebSockets, and pure mathematical optimization algorithms.

---

## 🏛️ System Architecture

```
                       ┌───────────────────────────────────────────────┐
                       │          Next.js App Router (TypeScript)      │
                       │   Tailwind CSS • Lucide • Recharts • Context  │
                       └───────────────┬───────────────┬───────────────┘
                                       │               │
                          REST (JSON)  │               │ WebSocket (/ws)
                                       ▼               ▼
                       ┌───────────────────────────────────────────────┐
                       │             Python FastAPI Backend            │
                       │   Pydantic V2 • SQLAlchemy 2.0 • PyMySQL      │
                       ├───────────────────────────────────────────────┤
                       │ Core Services:                                │
                       │ - 0/1 Knapsack Optimizer (Dynamic Prog.)      │
                       │ - Longest Increasing Subsequence (Sales Trend)│
                       │ - QuickSort Profit Margin Ranking             │
                       │ - Pareto 80/20 Sales Distribution Engine      │
                       │ - Greedy Margin & Price Advice                │
                       │ - Atomic Recipe Ingredient Stock Deduction    │
                       │ - JWT Authentication & Bcrypt RBAC            │
                       └───────────────────────┬───────────────────────┘
                                               │
                                      SQLAlchemy ORM
                                               ▼
                       ┌───────────────────────────────────────────────┐
                       │            MySQL Database (v8.0)              │
                       │   Categories, Menu, Ingredients, Recipes,     │
                       │   Orders, OrderItems, Users, Analytics        │
                       └───────────────────────────────────────────────┘
```

---

## 🚀 Key Features

### 1. Customer Dining Portal
- **Editorial Hospitality Aesthetic**: Warm ivory, deep forest green, and charcoal visual identity.
- **Dining Menu**: Category filtering, instant search, and realistic food photography.
- **Recipe & Preparation Transparency**: Prep times and dish breakdowns.
- **Tasting Cart & Checkout**: Live 5% GST calculation, guest details, and dining mode selection (Takeaway vs Dine-In Table).
- **Live Order Tracking**: Real-time status progress (`Pending` → `Confirmed` → `Preparing` → `Ready` → `Completed`) over WebSockets.

### 2. Shopkeeper Command Center
- **Executive KPI Dashboard**: Today's revenue, order counts, pending kitchen queue, and low-stock alerts.
- **Live Order Board**: Dispatch and transition order statuses in real time.
- **Menu Management**: Full CRUD operations for dishes, prices, prep times, categories, and availability.
- **Inventory & Stock Management**: Live ingredient stock tracking, minimum required thresholds, max capacity capping, and stock adjusters.
- **Recipe BOM Matrix**: Link dishes to multiple ingredients and exact serving requirements.
- **Customer Ledger**: Track lifetime spend, ticket counts, and guest contact information.

### 3. Intelligent Optimization Center
1. **0/1 Knapsack Optimization (Dynamic Programming)**:
   - Maximizes expected profit output given live kitchen ingredient capacities.
   - Explains selected vs rejected dish combinations.
2. **Longest Increasing Subsequence (LIS)**:
   - Evaluates consecutive sales growth streak length.
3. **QuickSort Profit Margin Ranking**:
   - Recursively partitions and ranks dishes by margin percentage.
4. **Pareto (80/20) Analysis**:
   - Highlights the core dishes contributing to 80% of volume.
5. **Greedy Pricing & Discount Suggestions**:
   - Recommends price bumps for low margins (< 20%) and discount opportunities for high margins (> 60%).
6. **Inventory Shortage Predictions**:
   - Flags critical ingredients approaching zero stock and suggests reorder amounts.

---

## 🛠️ Local Setup & Execution

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- MySQL Server 8.0+

### 1. Database Setup & Migration
1. Ensure your MySQL server is running.
2. Copy the environment variables:
   ```bash
   cp .env.example .env
   ```
3. Update the database credentials in `.env`.
4. Run migrations:
   ```bash
   python migrations.py
   ```

### 2. Backend Setup
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the FastAPI development server:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   API Docs available at: `http://localhost:8000/docs`

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

### 4. Running Automated Tests
```bash
python -m pytest backend/tests/
```

---

## 🔑 Default Credentials

- **Admin Account**:
  - Username: `admin`
  - Password: `admin123`
- **Customer Demo Account**:
  - Username: `demo_customer`
  - Password: `customer123`

---

## 🌐 Production Deployment Guide

### A. Backend (Render / Railway)
1. Push this repository to GitHub.
2. Connect your repo to **Render** as a Web Service.
3. Use the included `render.yaml` or set:
   - Build Command: `pip install -r requirements.txt && python migrations.py`
   - Start Command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
4. Set environment variables: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SECRET_KEY`, `CORS_ORIGINS`.

### B. Frontend (Vercel)
1. Import the repository in **Vercel**.
2. Set Root Directory to `frontend`.
3. Add Environment Variables:
   - `NEXT_PUBLIC_API_URL`: Your deployed backend URL (e.g. `https://your-api.onrender.com`)
   - `NEXT_PUBLIC_WS_URL`: Your deployed WebSocket URL (e.g. `wss://your-api.onrender.com/ws`)
4. Deploy!

