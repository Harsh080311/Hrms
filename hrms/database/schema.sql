-- HRMS Database Schema (PostgreSQL)
-- Covers: Organization, Employees & Auth, Attendance & Shifts, Holidays,
-- Leave Management, Compensation & Payroll, Performance Reviews,
-- Recruitment, Assets, and Employee Documents.

-- ==========================================
-- 1. ORGANIZATION STRUCTURE
-- ==========================================

CREATE TABLE departments (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT,
    manager_id      BIGINT, -- FK added after employees table exists
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE designations (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(100) NOT NULL UNIQUE,
    grade_level     VARCHAR(20),
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 2. EMPLOYEES & AUTHENTICATION
-- ==========================================

CREATE TABLE employees (
    id                  BIGSERIAL PRIMARY KEY,
    employee_code       VARCHAR(30) NOT NULL UNIQUE,
    first_name          VARCHAR(80) NOT NULL,
    last_name           VARCHAR(80) NOT NULL,
    email               VARCHAR(150) NOT NULL UNIQUE,
    phone               VARCHAR(30),
    date_of_birth       DATE,
    gender              VARCHAR(20),
    address             TEXT,
    department_id       BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    designation_id      BIGINT REFERENCES designations(id) ON DELETE SET NULL,
    manager_id          BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    employment_type     VARCHAR(20) NOT NULL DEFAULT 'full_time'
                        CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
    hire_date           DATE NOT NULL,
    termination_date    DATE,
    status              VARCHAR(20) NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'on_leave', 'probation', 'terminated')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE departments
    ADD CONSTRAINT fk_departments_manager
    FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL;

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT UNIQUE REFERENCES employees(id) ON DELETE CASCADE,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    role            VARCHAR(20) NOT NULL DEFAULT 'employee'
                    CHECK (role IN ('admin', 'hr', 'manager', 'employee')),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 3. ATTENDANCE, SHIFTS & HOLIDAYS
-- ==========================================

CREATE TABLE shifts (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(80) NOT NULL UNIQUE,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    grace_minutes   INT NOT NULL DEFAULT 15 CHECK (grace_minutes >= 0),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employee_shifts (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    shift_id        BIGINT NOT NULL REFERENCES shifts(id) ON DELETE RESTRICT,
    effective_from  DATE NOT NULL,
    effective_to    DATE,
    CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

CREATE TABLE attendance (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    shift_id        BIGINT REFERENCES shifts(id) ON DELETE SET NULL,
    attendance_date DATE NOT NULL,
    clock_in        TIMESTAMPTZ,
    clock_out       TIMESTAMPTZ,
    work_hours      NUMERIC(5,2),
    status          VARCHAR(20) NOT NULL DEFAULT 'present'
                    CHECK (status IN ('present', 'absent', 'late', 'half_day', 'remote', 'holiday', 'on_leave')),
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (employee_id, attendance_date),
    CHECK (clock_out IS NULL OR clock_in IS NULL OR clock_out >= clock_in)
);

CREATE TABLE holidays (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    holiday_date    DATE NOT NULL UNIQUE,
    is_optional     BOOLEAN NOT NULL DEFAULT FALSE,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 4. LEAVE MANAGEMENT
-- ==========================================

CREATE TABLE leave_types (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(80) NOT NULL UNIQUE, -- e.g., Annual, Sick, Casual, Unpaid
    days_per_year       NUMERIC(5,2) NOT NULL DEFAULT 0,
    is_paid             BOOLEAN NOT NULL DEFAULT TRUE,
    carry_forward       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE leave_balances (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type_id   BIGINT NOT NULL REFERENCES leave_types(id) ON DELETE RESTRICT,
    year            INT NOT NULL,
    allocated_days  NUMERIC(5,2) NOT NULL DEFAULT 0,
    used_days       NUMERIC(5,2) NOT NULL DEFAULT 0,
    remaining_days  NUMERIC(5,2) GENERATED ALWAYS AS (allocated_days - used_days) STORED,
    UNIQUE (employee_id, leave_type_id, year)
);

CREATE TABLE leave_requests (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type_id   BIGINT NOT NULL REFERENCES leave_types(id) ON DELETE RESTRICT,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    total_days      NUMERIC(5,2) NOT NULL CHECK (total_days > 0),
    reason          TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    approved_by     BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    reviewed_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (end_date >= start_date)
);

-- ==========================================
-- 5. COMPENSATION & PAYROLL
-- ==========================================

CREATE TABLE salary_structures (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    base_salary     NUMERIC(12,2) NOT NULL CHECK (base_salary >= 0),
    housing_allow   NUMERIC(12,2) NOT NULL DEFAULT 0,
    transport_allow NUMERIC(12,2) NOT NULL DEFAULT 0,
    other_allow     NUMERIC(12,2) NOT NULL DEFAULT 0,
    tax_deduction   NUMERIC(12,2) NOT NULL DEFAULT 0,
    other_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
    currency        CHAR(3) NOT NULL DEFAULT 'USD',
    effective_from  DATE NOT NULL,
    effective_to    DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

CREATE TABLE payroll (
    id               BIGSERIAL PRIMARY KEY,
    employee_id      BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    pay_period_start DATE NOT NULL,
    pay_period_end   DATE NOT NULL,
    gross_pay        NUMERIC(12,2) NOT NULL CHECK (gross_pay >= 0),
    total_deductions NUMERIC(12,2) NOT NULL DEFAULT 0,
    bonus            NUMERIC(12,2) NOT NULL DEFAULT 0,
    net_pay          NUMERIC(12,2) NOT NULL CHECK (net_pay >= 0),
    currency         CHAR(3) NOT NULL DEFAULT 'USD',
    payment_date     DATE,
    payment_status   VARCHAR(20) NOT NULL DEFAULT 'pending'
                     CHECK (payment_status IN ('pending', 'processed', 'paid', 'failed')),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (employee_id, pay_period_start, pay_period_end),
    CHECK (pay_period_end >= pay_period_start)
);

-- ==========================================
-- 6. PERFORMANCE REVIEWS
-- ==========================================

CREATE TABLE performance_reviews (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    reviewer_id     BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    review_period   VARCHAR(50) NOT NULL, -- e.g., '2026-Q4'
    rating          NUMERIC(3,2) CHECK (rating BETWEEN 1.00 AND 5.00),
    strengths       TEXT,
    improvements    TEXT,
    comments        TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'submitted', 'acknowledged')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 7. RECRUITMENT
-- ==========================================

CREATE TABLE job_postings (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(150) NOT NULL,
    department_id   BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    designation_id  BIGINT REFERENCES designations(id) ON DELETE SET NULL,
    description     TEXT,
    location        VARCHAR(120),
    employment_type VARCHAR(20) NOT NULL DEFAULT 'full_time'
                    CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
    status          VARCHAR(20) NOT NULL DEFAULT 'open'
                    CHECK (status IN ('draft', 'open', 'closed', 'on_hold')),
    posted_at       TIMESTAMPTZ,
    closing_date    DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE applicants (
    id              BIGSERIAL PRIMARY KEY,
    job_posting_id  BIGINT NOT NULL REFERENCES job_postings(id) ON DELETE CASCADE,
    first_name      VARCHAR(80) NOT NULL,
    last_name       VARCHAR(80) NOT NULL,
    email           VARCHAR(150) NOT NULL,
    phone           VARCHAR(30),
    resume_url      TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'applied'
                    CHECK (status IN ('applied', 'screening', 'interview', 'offered', 'hired', 'rejected')),
    applied_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (job_posting_id, email)
);

CREATE TABLE interviews (
    id              BIGSERIAL PRIMARY KEY,
    applicant_id    BIGINT NOT NULL REFERENCES applicants(id) ON DELETE CASCADE,
    interviewer_id  BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    scheduled_at    TIMESTAMPTZ NOT NULL,
    mode            VARCHAR(20) NOT NULL DEFAULT 'video'
                    CHECK (mode IN ('in_person', 'video', 'phone')),
    feedback        TEXT,
    result          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (result IN ('pending', 'passed', 'failed', 'no_show')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 8. ASSETS & DOCUMENTS
-- ==========================================

CREATE TABLE assets (
    id              BIGSERIAL PRIMARY KEY,
    asset_tag       VARCHAR(50) NOT NULL UNIQUE,
    name            VARCHAR(120) NOT NULL,
    category        VARCHAR(60) NOT NULL, -- e.g., Laptop, Monitor, Access Card
    serial_number   VARCHAR(100) UNIQUE,
    assigned_to     BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    assigned_date   DATE,
    status          VARCHAR(20) NOT NULL DEFAULT 'available'
                    CHECK (status IN ('available', 'assigned', 'maintenance', 'retired')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employee_documents (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    doc_type        VARCHAR(60) NOT NULL, -- e.g., Contract, ID Proof, Certificate
    title           VARCHAR(150) NOT NULL,
    file_url        TEXT NOT NULL,
    uploaded_by     BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    uploaded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 9. INDEXES
-- ==========================================

CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_manager ON employees(manager_id);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_employee_shifts_employee ON employee_shifts(employee_id);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_leave_requests_employee_status ON leave_requests(employee_id, status);
CREATE INDEX idx_payroll_period ON payroll(pay_period_start, pay_period_end);
CREATE INDEX idx_applicants_job_status ON applicants(job_posting_id, status);
CREATE INDEX idx_assets_assigned_to ON assets(assigned_to);
CREATE INDEX idx_employee_documents_employee ON employee_documents(employee_id);
