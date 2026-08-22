/*
# Create Dayflow HR data tables

1. New Tables
- `employees` stores the shared employee directory, role, department, location, and employment status.
- `leave_requests` stores time-off applications and their approval status.
- `attendance_records` stores daily attendance status and working hours.
2. Seed Data
- Adds a small realistic team and current sample activity so the dashboard is useful on first open.
3. Security
- Enables row-level security on every table.
- Adds four explicit CRUD policies per table for the intentionally shared single-tenant demo workspace.

Important notes:
1. This first version intentionally has no sign-in screen, so the dashboard uses the anon role.
2. Policies permit shared workspace CRUD because this is a single-tenant HR demo and access control is represented by the product UI.
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  role text NOT NULL,
  department text NOT NULL,
  location text NOT NULL DEFAULT 'Remote',
  employment_type text NOT NULL DEFAULT 'Full-time',
  status text NOT NULL DEFAULT 'Active',
  avatar_color text NOT NULL DEFAULT '#1f6f78',
  joined_on date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  attendance_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'Present',
  check_in text,
  check_out text,
  hours numeric(4,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(employee_id, attendance_date)
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "shared_select_employees" ON employees;
CREATE POLICY "shared_select_employees" ON employees FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_employees" ON employees;
CREATE POLICY "shared_insert_employees" ON employees FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_employees" ON employees;
CREATE POLICY "shared_update_employees" ON employees FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_employees" ON employees;
CREATE POLICY "shared_delete_employees" ON employees FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_select_leave_requests" ON leave_requests;
CREATE POLICY "shared_select_leave_requests" ON leave_requests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_leave_requests" ON leave_requests;
CREATE POLICY "shared_insert_leave_requests" ON leave_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_leave_requests" ON leave_requests;
CREATE POLICY "shared_update_leave_requests" ON leave_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_leave_requests" ON leave_requests;
CREATE POLICY "shared_delete_leave_requests" ON leave_requests FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_select_attendance_records" ON attendance_records;
CREATE POLICY "shared_select_attendance_records" ON attendance_records FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_attendance_records" ON attendance_records;
CREATE POLICY "shared_insert_attendance_records" ON attendance_records FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_attendance_records" ON attendance_records;
CREATE POLICY "shared_update_attendance_records" ON attendance_records FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_attendance_records" ON attendance_records;
CREATE POLICY "shared_delete_attendance_records" ON attendance_records FOR DELETE TO anon, authenticated USING (true);

INSERT INTO employees (name, email, role, department, location, employment_type, status, avatar_color, joined_on)
VALUES
  ('Olivia Rhye', 'olivia@dayflow.co', 'Product Designer', 'Design', 'New York, US', 'Full-time', 'Active', '#e07a5f', '2023-04-12'),
  ('Phoenix Baker', 'phoenix@dayflow.co', 'HR Manager', 'People', 'London, UK', 'Full-time', 'Active', '#6c8e73', '2022-08-21'),
  ('Lana Steiner', 'lana@dayflow.co', 'Front-end Developer', 'Engineering', 'Berlin, DE', 'Full-time', 'Active', '#7b6d8d', '2024-01-15'),
  ('Demi Wilkinson', 'demi@dayflow.co', 'Growth Marketer', 'Marketing', 'Remote', 'Full-time', 'Active', '#d59b54', '2023-11-02'),
  ('Candice Wu', 'candice@dayflow.co', 'UX Researcher', 'Design', 'San Francisco, US', 'Part-time', 'Active', '#5c7c89', '2024-03-18'),
  ('Natali Craig', 'natali@dayflow.co', 'Head of Sales', 'Sales', 'New York, US', 'Full-time', 'On leave', '#ba6a7e', '2021-06-04')
ON CONFLICT (email) DO NOTHING;

INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
SELECT id, 'Annual leave', '2026-08-25', '2026-08-28', 'Family trip', 'Pending' FROM employees WHERE email = 'olivia@dayflow.co'
ON CONFLICT DO NOTHING;
INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
SELECT id, 'Sick leave', '2026-08-20', '2026-08-20', 'Not feeling well', 'Approved' FROM employees WHERE email = 'lana@dayflow.co'
ON CONFLICT DO NOTHING;
INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
SELECT id, 'Annual leave', '2026-08-29', '2026-09-02', 'Summer break', 'Pending' FROM employees WHERE email = 'natali@dayflow.co'
ON CONFLICT DO NOTHING;

INSERT INTO attendance_records (employee_id, attendance_date, status, check_in, check_out, hours)
SELECT id, CURRENT_DATE, 'Present', '08:42', '17:36', 8.90 FROM employees WHERE email = 'olivia@dayflow.co'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;
INSERT INTO attendance_records (employee_id, attendance_date, status, check_in, check_out, hours)
SELECT id, CURRENT_DATE, 'Present', '09:05', '18:02', 8.95 FROM employees WHERE email = 'phoenix@dayflow.co'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;
INSERT INTO attendance_records (employee_id, attendance_date, status, check_in, check_out, hours)
SELECT id, CURRENT_DATE, 'Late', '10:18', '18:45', 8.45 FROM employees WHERE email = 'lana@dayflow.co'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;
INSERT INTO attendance_records (employee_id, attendance_date, status, check_in, check_out, hours)
SELECT id, CURRENT_DATE, 'Present', '08:56', '17:28', 8.53 FROM employees WHERE email = 'demi@dayflow.co'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;
INSERT INTO attendance_records (employee_id, attendance_date, status, check_in, check_out, hours)
SELECT id, CURRENT_DATE, 'On leave', NULL, NULL, 0 FROM employees WHERE email = 'natali@dayflow.co'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;