# WorkPulse HRMS

A full-stack **Human Resource Management System (HRMS)** built with **React.js + Tailwind CSS** on the frontend and **Java 21, Spring Boot 3.4, Spring Security (JWT), Spring Data JPA / Hibernate, Maven, and MySQL 8** on the backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18 (Vite), React Router, Axios |
| Styling | Tailwind CSS v4, Lucide React Icons |
| Backend | Java 21, Spring Boot 3.4.2 |
| Security | Spring Security 6, Stateless JWT (`jjwt` 0.12.6), BCrypt |
| Database | MySQL 8.0+ |
| ORM | Spring Data JPA, Hibernate |
| Build Tool | Maven |
| API Testing | Postman (`postman/HRMS.postman_collection.json`) |
| Deployment | Vercel (Frontend) + Render (Backend Docker) |

---

## Project Structure

```text
hrms/
├── backend/                     # Spring Boot 3.4 API (Java 21, Maven)
│   ├── src/main/java/com/hrms/
│   │   ├── config/              # DataInitializer (demo seed data)
│   │   ├── controller/          # REST controllers (Auth, Dashboard, Employees, etc.)
│   │   ├── dto/                 # Request/Response DTO records
│   │   ├── entity/              # JPA Entities + enums
│   │   ├── exception/           # GlobalExceptionHandler
│   │   ├── repository/          # Spring Data JPA repositories
│   │   ├── security/            # JWT filter, JwtService, SecurityConfig
│   │   └── service/             # DtoMapper
│   ├── Dockerfile               # Production Docker build for Render
│   └── pom.xml
├── frontend/                    # React + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── api/                 # Axios client with JWT interceptor
│   │   ├── components/          # Layout, Modal, StatusBadge
│   │   ├── context/             # AuthContext, ToastContext
│   │   └── pages/               # Login, Dashboard, Employees, Departments, Attendance, Leaves, Payroll, Holidays
│   ├── vercel.json              # SPA routing config for Vercel
│   └── package.json
├── database/
│   └── schema_mysql.sql         # Reference MySQL 8 schema
├── postman/
│   └── HRMS.postman_collection.json
└── render.yaml                  # Render Blueprint for backend deployment
```

---

## Demo Accounts (Auto-Seeded on First Startup)

| Role | Email | Password |
|---|---|---|
| **ADMIN** | `admin@hrms.com` | `Admin@123` |
| **HR** | `hr@hrms.com` | `Hr@12345` |
| **MANAGER** | `manager@hrms.com` | `Mgr@12345` |
| **EMPLOYEE** | `employee@hrms.com` | `Emp@12345` |

---

## Running Locally

### 1. MySQL Setup
Ensure MySQL 8.0+ is running locally. By default, the backend connects to:
- URL: `jdbc:mysql://localhost:3306/hrms?createDatabaseIfNotExist=true`
- Username: `root`
- Password: `root` (override with `DB_USERNAME` / `DB_PASSWORD` env vars)

Hibernate (`ddl-auto=update`) automatically creates all tables and `DataInitializer` seeds the demo data on the first run.

### 2. Start the Backend
```bash
cd hrms/backend
# Optional: set your MySQL password
# PowerShell: $env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```
Backend runs on **`http://localhost:8080`** (health check: `GET http://localhost:8080/api/health`).

### 3. Start the Frontend
```bash
cd hrms/frontend
npm install
npm run dev
```
Frontend runs on **`http://localhost:5173`** and automatically proxies `/api` requests to `http://localhost:8080`.

---

## Postman API Testing

1. Open Postman → **Import** → select `hrms/postman/HRMS.postman_collection.json`.
2. Run **Auth → Login (Admin)**. A test script automatically saves the JWT to the `{{token}}` collection variable.
3. Call any protected endpoint (`Dashboard`, `Employees`, `Departments`, `Attendance`, `Leaves`, `Payroll`, `Holidays`).

---

## Deployment (Render + Vercel)

### Backend on Render
1. Push the repository to GitHub.
2. In Render, create a **New Web Service** (or use **Blueprint** pointing to `hrms/render.yaml`).
3. Set Root Directory to `hrms/backend`, Runtime to `Docker`.
4. Add environment variables:
   - `DB_URL`: your cloud MySQL JDBC URL (e.g., Aiven / Railway / TiDB Cloud)
   - `DB_USERNAME` / `DB_PASSWORD`: database credentials
   - `JWT_SECRET`: strong Base64 secret
   - `CORS_ORIGINS`: your Vercel production URL (e.g., `https://workpulse-hrms.vercel.app`)

### Frontend on Vercel
1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `hrms/frontend`.
3. Add environment variable:
   - `VITE_API_BASE_URL`: `https://<your-render-service>.onrender.com/api`
4. Deploy! `vercel.json` handles React Router SPA rewrites automatically.
