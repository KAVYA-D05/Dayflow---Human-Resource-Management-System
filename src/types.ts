export type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  location: string;
  employment_type: string;
  status: string;
  avatar_color: string;
  joined_on?: string;
  created_at?: string;
};

export type LeaveRequest = {
  id: string;
  employee_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  created_at?: string;
};

export type Attendance = {
  id: string;
  employee_id: string;
  status: string;
  check_in: string | null;
  check_out: string | null;
  hours: number;
  attendance_date?: string;
};

export type Profile = {
  name: string;
  role: string;
};
