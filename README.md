# StoreRate - Store Rating & Management Platform

A full-stack web application built according to the **FullStack Intern Coding Challenge** specification, allowing users to browse and submit ratings (1 to 5 stars) for registered stores, with a unified role-based authentication and management system.

---

## 🛠️ Tech Stack

- **Frontend**: [React.js](https://react.dev/) (Vite), [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React Icons](https://lucide.dev/)
- **Backend**: [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/), [JSON Web Tokens (JWT)](https://jwt.io/), [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (pg pool, `schema.sql`, indexes, relational constraints, plus automatic in-memory PostgreSQL emulator `pg-mem` for zero-config instant testing)

---

## 🚀 Key Features by User Role

### 1. System Administrator
- **Dashboard Metrics**:
  - Total number of registered users.
  - Total number of registered stores.
  - Total number of submitted ratings across the platform.
- **Stores Management**:
  - View list of all stores: Name, Email, Address, Overall Rating, Assigned Owner.
  - Search stores by Name, Email, or Address.
  - Multi-column sorting (ascending / descending) on Name, Email, Address, Rating, Date.
  - Add new stores with Name, Email, Address, and assign an existing Store Owner.
- **Users Management**:
  - View all registered users: Name, Email, Address, Role (`ADMIN`, `USER`, `STORE_OWNER`).
  - **Store Owner Rating Integration**: Displays the store's average rating directly in the user row for Store Owners.
  - Role filter (`All`, `System Administrator`, `Store Owner`, `Normal User`) and search.
  - Add new users with role selection (`ADMIN`, `USER`, `STORE_OWNER`).
- **Authentication**: Single unified login & secure logout.

### 2. Normal User
- **Self-Registration**: Sign up through the registration form with strict field validations.
- **Store Directory**:
  - View all registered stores.
  - Search stores by **Name** and **Address**.
  - Sort table by Store Name, Address, Overall Rating, or Your Rating.
- **Rating Submissions**:
  - Interactive 1 to 5 star rating submission.
  - Displays user's submitted rating and store's overall average rating.
  - Option to **modify** their previously submitted rating.
- **Account Management**: Update password after logging in with real-time requirement validation.

### 3. Store Owner
- **Dashboard**:
  - Displays assigned storefront information (Name, Email, Physical Address).
  - Prominent **Average Store Rating** card (e.g. `4.5 / 5.0`) with total reviews count.
  - **Customer Ratings Breakdown**: Table of all users who submitted ratings for their store, including Customer Name, Email, Physical Address, Submitted Rating (1 to 5 stars), and Submission Date.
  - Search customers by Name, Email, or Address.
  - Sort customer reviews table by Name, Email, Address, Rating, or Date.
- **Account Management**: Update password after logging in.

---

## 📋 Strict Form Validations Enforced

Both frontend forms and backend middleware strictly validate:
- **Name**: Minimum 20 characters, Maximum 60 characters (live character count badge).
- **Address**: Maximum 400 characters.
- **Password**: 8 to 16 characters, must include at least one uppercase letter and at least one special character (`(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}`).
- **Email**: Standard RFC-compliant email validation format.

---

## 👥 Demo Pre-Seeded Accounts

The application includes one-click demo login buttons on the sign-in page for instant evaluation:

| Role | Name | Email | Password |
|---|---|---|---|
| **System Admin** | `System Administrator Main` | `admin@storerate.com` | `Admin@12345` |
| **Store Owner** | `Store Owner Benjamin Vance` | `benjamin.owner@storerate.com` | `Admin@12345` |
| **Store Owner** | `Store Owner Clara Oswald` | `clara.owner@storerate.com` | `Admin@12345` |
| **Normal User** | `Normal User Alexander Hayes` | `alexander.user@storerate.com` | `Admin@12345` |
| **Normal User** | `Normal User Beatrice Collins` | `beatrice.user@storerate.com` | `Admin@12345` |

---

## ⚙️ Running Locally

### Prerequisites
- Node.js (v18+)
- (Optional) PostgreSQL database instance

### 1. Backend Setup
```bash
cd backend
npm install

# Start backend server (runs on port 5000)
npm start
```
*Note: If PostgreSQL is running locally or a cloud `DATABASE_URL` is configured in `backend/.env`, it will connect to PostgreSQL. If no local PostgreSQL is reachable, it automatically initializes an in-memory PostgreSQL emulator (`pg-mem`) with pre-seeded data so you can test everything immediately without any extra setup.*

### 2. Frontend Setup
```bash
cd Frontend
npm install

# Start Vite React frontend
npm run dev
```
Open **`http://localhost:3000/`** (or the port indicated by Vite) in your browser.

---

## 🗄️ PostgreSQL Database Schema (`backend/db/schema.sql`)

```sql
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(60) NOT NULL CHECK (LENGTH(name) >= 20 AND LENGTH(name) <= 60),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(400) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'USER', 'STORE_OWNER')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stores (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    address VARCHAR(400) NOT NULL,
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_store_rating UNIQUE (user_id, store_id)
);
```
