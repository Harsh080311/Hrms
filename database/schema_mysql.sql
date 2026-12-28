-- HRMS Database Schema (MySQL 8.0+)
-- Open and execute this file in MySQL Workbench.

CREATE DATABASE IF NOT EXISTS hrms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hrms;

-- ==========================================
-- 1. ORGANIZATION STRUCTURE
-- ==========================================

CREATE TABLE departments (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT,
    manager_id      BIGINT UNSIGNED NULL, -- FK added after employees table exists
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE designations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(100) NOT NULL UNIQUE,
    grade_level     VARCHAR(20),
    description     TEXT,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==========================================
-- 2. EMPLOYEES & AUTHENTICATION
-- ==========================================

CREATE TABLE employees (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_code       VARCHAR(30) NOT NULL UNIQUE,
    first_name          VARCHAR(80) NOT NULL,
    last_name           VARCHAR(80) NOT NULL,
    email               VARCHAR(150) NOT NULL UNIQUE,
    phone               VARCHAR(30),
    date_of_birth       DATE,
    gender              VARCHAR(20),
    address             TEXT,
    department_id       BIGINT UNSIGNED NULL,
    designation_id      BIGINT UNSIGNED NULL,
    manager_id          BIGINT UNSIGNED NULL,
    employment_type     ENUM('full_time', 'part_time', 'contract', 'intern') NOT NULL DEFAULT 'full_time',
    hire_date           DATE NOT NULL,
    termination_date    DATE NULL,
    status              ENUM('active', 'on_leave', 'probation', 'terminated') NOT NULL DEFAULT 'active',
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    FOREIGN KEY (designation_id) REFERENCES designations(id) ON DELETE SET NULL,
    FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB;

ALTER TABLE departments
    ADD CONSTRAINT fk_departments_manager
    FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL;

CREATE TABLE users (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NULL UNIQUE,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    role            ENUM('admin', 'hr', 'manager', 'employee') NOT NULL DEFAULT 'employee',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   DATETIME NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==========================================
-- 3. ATTENDANCE, SHIFTS & HOLIDAYS
-- ==========================================

CREATE TABLE shifts (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(80) NOT NULL UNIQUE,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    grace_minutes   INT UNSIGNED NOT NULL DEFAULT 15,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE employee_shifts (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    shift_id        BIGINT UNSIGNED NOT NULL,
    effective_from  DATE NOT NULL,
    effective_to    DATE NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE RESTRICT,
    CHECK (effective_to IS NULL OR effective_to >= effective_from)
) ENGINE=InnoDB;

CREATE TABLE attendance (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    shift_id        BIGINT UNSIGNED NULL,
    attendance_date DATE NOT NULL,
    clock_in        DATETIME NULL,
    clock_out       DATETIME NULL,
    work_hours      DECIMAL(5,2) NULL,
    status          ENUM('present', 'absent', 'late', 'half_day', 'remote', 'holiday', 'on_leave') NOT NULL DEFAULT 'present',
    notes           TEXT,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_attendance_emp_date (employee_id, attendance_date),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE SET NULL,
    CHECK (clock_out IS NULL OR clock_in IS NULL OR clock_out >= clock_in)
) ENGINE=InnoDB;

CREATE TABLE holidays (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    holiday_date    DATE NOT NULL UNIQUE,
    is_optional     BOOLEAN NOT NULL DEFAULT FALSE,
    description     TEXT,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==========================================
-- 4. LEAVE MANAGEMENT
-- ==========================================

CREATE TABLE leave_types (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(80) NOT NULL UNIQUE,
    days_per_year   DECIMAL(5,2) NOT NULL DEFAULT 0,
    is_paid         BOOLEAN NOT NULL DEFAULT TRUE,
    carry_forward   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE leave_balances (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    leave_type_id   BIGINT UNSIGNED NOT NULL,
    year            INT NOT NULL,
    allocated_days  DECIMAL(5,2) NOT NULL DEFAULT 0,
    used_days       DECIMAL(5,2) NOT NULL DEFAULT 0,
    remaining_days  DECIMAL(5,2) AS (allocated_days - used_days) STORED,
    UNIQUE KEY uq_leave_balance (employee_id, leave_type_id, year),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE leave_requests (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    leave_type_id   BIGINT UNSIGNED NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    total_days      DECIMAL(5,2) NOT NULL,
    reason          TEXT,
    status          ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
    approved_by     BIGINT UNSIGNED NULL,
    reviewed_at     DATETIME NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE RESTRICT,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
    CHECK (total_days > 0),
    CHECK (end_date >= start_date)
) ENGINE=InnoDB;

-- ==========================================
-- 5. COMPENSATION & PAYROLL
-- ==========================================

CREATE TABLE salary_structures (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    base_salary     DECIMAL(12,2) NOT NULL,
    housing_allow   DECIMAL(12,2) NOT NULL DEFAULT 0,
    transport_allow DECIMAL(12,2) NOT NULL DEFAULT 0,
    other_allow     DECIMAL(12,2) NOT NULL DEFAULT 0,
    tax_deduction   DECIMAL(12,2) NOT NULL DEFAULT 0,
    other_deduction DECIMAL(12,2) NOT NULL DEFAULT 0,
    currency        CHAR(3) NOT NULL DEFAULT 'INR',
    effective_from  DATE NOT NULL,
    effective_to    DATE NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    CHECK (base_salary >= 0),
    CHECK (effective_to IS NULL OR effective_to >= effective_from)
) ENGINE=InnoDB;

CREATE TABLE payroll (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id      BIGINT UNSIGNED NOT NULL,
    pay_period_start DATE NOT NULL,
    pay_period_end   DATE NOT NULL,
    gross_pay        DECIMAL(12,2) NOT NULL,
    total_deductions DECIMAL(12,2) NOT NULL DEFAULT 0,
    bonus            DECIMAL(12,2) NOT NULL DEFAULT 0,
    net_pay          DECIMAL(12,2) NOT NULL,
    currency         CHAR(3) NOT NULL DEFAULT 'INR',
    payment_date     DATE NULL,
    payment_status   ENUM('pending', 'processed', 'paid', 'failed') NOT NULL DEFAULT 'pending',
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_payroll_period (employee_id, pay_period_start, pay_period_end),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    CHECK (gross_pay >= 0),
    CHECK (net_pay >= 0),
    CHECK (pay_period_end >= pay_period_start)
) ENGINE=InnoDB;

-- ==========================================
-- 6. PERFORMANCE REVIEWS
-- ==========================================

CREATE TABLE performance_reviews (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    reviewer_id     BIGINT UNSIGNED NULL,
    review_period   VARCHAR(50) NOT NULL,
    rating          DECIMAL(3,2) NULL,
    strengths       TEXT,
    improvements    TEXT,
    comments        TEXT,
    status          ENUM('draft', 'submitted', 'acknowledged') NOT NULL DEFAULT 'draft',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES employees(id) ON DELETE SET NULL,
    CHECK (rating IS NULL OR (rating >= 1.00 AND rating <= 5.00))
) ENGINE=InnoDB;

-- ==========================================
-- 7. RECRUITMENT
-- ==========================================

CREATE TABLE job_postings (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(150) NOT NULL,
    department_id   BIGINT UNSIGNED NULL,
    designation_id  BIGINT UNSIGNED NULL,
    description     TEXT,
    location        VARCHAR(120),
    employment_type ENUM('full_time', 'part_time', 'contract', 'intern') NOT NULL DEFAULT 'full_time',
    status          ENUM('draft', 'open', 'closed', 'on_hold') NOT NULL DEFAULT 'open',
    posted_at       DATETIME NULL,
    closing_date    DATE NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    FOREIGN KEY (designation_id) REFERENCES designations(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE applicants (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    job_posting_id  BIGINT UNSIGNED NOT NULL,
    first_name      VARCHAR(80) NOT NULL,
    last_name       VARCHAR(80) NOT NULL,
    email           VARCHAR(150) NOT NULL,
    phone           VARCHAR(30),
    resume_url      TEXT,
    status          ENUM('applied', 'screening', 'interview', 'offered', 'hired', 'rejected') NOT NULL DEFAULT 'applied',
    applied_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_applicant_job_email (job_posting_id, email),
    FOREIGN KEY (job_posting_id) REFERENCES job_postings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE interviews (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    applicant_id    BIGINT UNSIGNED NOT NULL,
    interviewer_id  BIGINT UNSIGNED NULL,
    scheduled_at    DATETIME NOT NULL,
    mode            ENUM('in_person', 'video', 'phone') NOT NULL DEFAULT 'video',
    feedback        TEXT,
    result          ENUM('pending', 'passed', 'failed', 'no_show') NOT NULL DEFAULT 'pending',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE,
    FOREIGN KEY (interviewer_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==========================================
-- 8. ASSETS & DOCUMENTS
-- ==========================================

CREATE TABLE assets (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    asset_tag       VARCHAR(50) NOT NULL UNIQUE,
    name            VARCHAR(120) NOT NULL,
    category        VARCHAR(60) NOT NULL,
    serial_number   VARCHAR(100) UNIQUE,
    assigned_to     BIGINT UNSIGNED NULL,
    assigned_date   DATE NULL,
    status          ENUM('available', 'assigned', 'maintenance', 'retired') NOT NULL DEFAULT 'available',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_to) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE employee_documents (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    employee_id     BIGINT UNSIGNED NOT NULL,
    doc_type        VARCHAR(60) NOT NULL,
    title           VARCHAR(150) NOT NULL,
    file_url        TEXT NOT NULL,
    uploaded_by     BIGINT UNSIGNED NULL,
    uploaded_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB;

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
