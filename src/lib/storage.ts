import { Employee, Attendance, LeaveRequest, Profile } from '../types';

export const GOOGLE_CLIENT_ID = '125894052434-visnnosipmc5ctjm712ll7vl3bsrrlob.apps.googleusercontent.com';

const KEYS = {
  SESSION: 'dayflow_auth_session_v5',
  EMPLOYEES: 'dayflow_employees_v5',
  ATTENDANCE: 'dayflow_attendance_v5',
  LEAVE_REQUESTS: 'dayflow_leave_requests_v5',
  PROFILE: 'dayflow_profile_v5',
  CLOCK_STATE: 'dayflow_active_clock_state_v5',
};

export type AuthSession = {
  user: {
    id: string;
    email: string;
    name: string;
    picture?: string;
    role: 'hr_admin' | 'employee';
  };
};

export type ClockState = {
  isClockedIn: boolean;
  check_in: string | null;
  check_out: string | null;
  checkInTimestamp: number | null;
  email: string;
  employeeId?: string;
  date: string;
  hours?: number;
};

export const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    name: 'Olivia Rhye',
    email: 'employee@dayflow.co',
    role: 'Senior UI Designer',
    department: 'Design',
    location: 'San Francisco, CA',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#0f766e',
    joined_on: 'Jan 15, 2024',
  },
  {
    id: 'emp-2',
    name: 'Jordan Davis',
    email: 'admin@dayflow.co',
    role: 'HR Director',
    department: 'People',
    location: 'New York, NY',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#d97706',
    joined_on: 'Mar 10, 2023',
  },
  {
    id: 'emp-3',
    name: 'Phoenix Baker',
    email: 'phoenix@dayflow.co',
    role: 'Engineering Lead',
    department: 'Engineering',
    location: 'Remote, US',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#0284c7',
    joined_on: 'May 02, 2023',
  },
  {
    id: 'emp-4',
    name: 'Lana Steiner',
    email: 'lana@dayflow.co',
    role: 'Product Designer',
    department: 'Design',
    location: 'San Francisco, CA',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#8b5cf6',
    joined_on: 'Nov 12, 2024',
  },
  {
    id: 'emp-5',
    name: 'Demi Wilkinson',
    email: 'demi@dayflow.co',
    role: 'Frontend Developer',
    department: 'Engineering',
    location: 'Austin, TX',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#10b981',
    joined_on: 'Feb 20, 2025',
  },
  {
    id: 'emp-6',
    name: 'Candice Wu',
    email: 'candice@dayflow.co',
    role: 'Product Manager',
    department: 'Product',
    location: 'Seattle, WA',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#ec4899',
    joined_on: 'Sep 18, 2023',
  },
  {
    id: 'emp-7',
    name: 'Natali Craig',
    email: 'natali@dayflow.co',
    role: 'UX Researcher',
    department: 'Design',
    location: 'San Francisco, CA',
    employment_type: 'Full-time',
    status: 'On leave',
    avatar_color: '#f43f5e',
    joined_on: 'Aug 05, 2024',
  },
  {
    id: 'emp-8',
    name: 'Drew Cano',
    email: 'drew@dayflow.co',
    role: 'DevOps Engineer',
    department: 'Engineering',
    location: 'Chicago, IL',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#6366f1',
    joined_on: 'Apr 14, 2024',
  },
  {
    id: 'emp-9',
    name: 'Orlando Diggs',
    email: 'orlando@dayflow.co',
    role: 'Marketing Lead',
    department: 'Marketing',
    location: 'New York, NY',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#e11d48',
    joined_on: 'Jun 30, 2023',
  },
  {
    id: 'emp-10',
    name: 'Kate Morrison',
    email: 'kate@dayflow.co',
    role: 'QA Automation Engineer',
    department: 'Engineering',
    location: 'Austin, TX',
    employment_type: 'Full-time',
    status: 'Active',
    avatar_color: '#14b8a6',
    joined_on: 'Oct 08, 2024',
  },
];

export const DEFAULT_ATTENDANCE: Attendance[] = [
  {
    id: 'att-1',
    employee_id: 'emp-1',
    status: 'Present',
    check_in: '09:00:00 AM',
    check_out: null,
    hours: 8.0,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-2',
    employee_id: 'emp-2',
    status: 'Present',
    check_in: '08:45:00 AM',
    check_out: null,
    hours: 8.25,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-3',
    employee_id: 'emp-3',
    status: 'Present',
    check_in: '09:05:00 AM',
    check_out: null,
    hours: 8.0,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-4',
    employee_id: 'emp-4',
    status: 'Present',
    check_in: '08:52:00 AM',
    check_out: null,
    hours: 8.1,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-5',
    employee_id: 'emp-5',
    status: 'Present',
    check_in: '09:15:00 AM',
    check_out: null,
    hours: 7.75,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-6',
    employee_id: 'emp-6',
    status: 'Present',
    check_in: '08:58:00 AM',
    check_out: null,
    hours: 8.0,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-7',
    employee_id: 'emp-7',
    status: 'On leave',
    check_in: null,
    check_out: null,
    hours: 0,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-8',
    employee_id: 'emp-8',
    status: 'Present',
    check_in: '09:02:00 AM',
    check_out: null,
    hours: 8.0,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-9',
    employee_id: 'emp-9',
    status: 'Present',
    check_in: '09:10:00 AM',
    check_out: null,
    hours: 7.8,
    attendance_date: new Date().toISOString().split('T')[0],
  },
  {
    id: 'att-10',
    employee_id: 'emp-10',
    status: 'Present',
    check_in: '08:50:00 AM',
    check_out: null,
    hours: 8.2,
    attendance_date: new Date().toISOString().split('T')[0],
  },
];

export const DEFAULT_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'leave-1',
    employee_id: 'emp-1',
    leave_type: 'Paid Time Off (PTO)',
    start_date: '2026-09-01',
    end_date: '2026-09-04',
    reason: 'Annual family vacation to Pacific Coast',
    status: 'Pending',
    created_at: new Date().toISOString(),
  },
  {
    id: 'leave-2',
    employee_id: 'emp-7',
    leave_type: 'Sick / Medical Leave',
    start_date: '2026-08-20',
    end_date: '2026-08-23',
    reason: 'Medical recovery after dental surgery',
    status: 'Approved',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'leave-3',
    employee_id: 'emp-4',
    leave_type: 'Casual Time Off',
    start_date: '2026-08-28',
    end_date: '2026-08-28',
    reason: 'Personal errands & appointments',
    status: 'Approved',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'leave-4',
    employee_id: 'emp-6',
    leave_type: 'Paid Time Off (PTO)',
    start_date: '2026-09-12',
    end_date: '2026-09-15',
    reason: 'Conference & team offsite',
    status: 'Pending',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

// Helper to safely read from localStorage
function get<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (err) {
    console.warn(`localStorage read error for ${key}:`, err);
    return fallback;
  }
}

// Helper to safely write to localStorage
function set<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`localStorage write error for ${key}:`, err);
  }
}

export const storage = {
  getSession: (): AuthSession | null => get<AuthSession | null>(KEYS.SESSION, null),
  setSession: (session: AuthSession | null) => set(KEYS.SESSION, session),
  clearSession: () => {
    try {
      localStorage.removeItem(KEYS.SESSION);
    } catch (err) {
      console.warn('localStorage clear error:', err);
    }
  },

  getEmployees: (): Employee[] => get<Employee[]>(KEYS.EMPLOYEES, DEFAULT_EMPLOYEES),
  setEmployees: (employees: Employee[]) => set(KEYS.EMPLOYEES, employees),

  getAttendance: (): Attendance[] => get<Attendance[]>(KEYS.ATTENDANCE, DEFAULT_ATTENDANCE),
  setAttendance: (attendance: Attendance[]) => set(KEYS.ATTENDANCE, attendance),

  getLeaveRequests: (): LeaveRequest[] => get<LeaveRequest[]>(KEYS.LEAVE_REQUESTS, DEFAULT_LEAVE_REQUESTS),
  setLeaveRequests: (requests: LeaveRequest[]) => set(KEYS.LEAVE_REQUESTS, requests),

  getProfile: (): Profile | null => get<Profile | null>(KEYS.PROFILE, null),
  setProfile: (profile: Profile | null) => set(KEYS.PROFILE, profile),

  getClockState: (emailOrId?: string): ClockState | null => {
    const globalState = get<ClockState | null>(KEYS.CLOCK_STATE, null);
    if (globalState) return globalState;

    return {
      isClockedIn: true,
      check_in: '09:00:00 AM',
      check_out: null,
      checkInTimestamp: Date.now(),
      email: emailOrId || 'employee@dayflow.co',
      date: new Date().toISOString().split('T')[0],
    };
  },

  setClockState: (state: ClockState) => {
    set(KEYS.CLOCK_STATE, state);
  },
};
