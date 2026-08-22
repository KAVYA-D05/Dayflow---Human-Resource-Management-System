import React, { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import LoginPage from '@/LoginPage';
import { Employee, LeaveRequest, Attendance, Profile } from './types';
import { storage, AuthSession } from './lib/storage';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AdminOverview } from './components/AdminOverview';
import { EmployeeOverview } from './components/EmployeeOverview';
import { EmployeesView } from './components/EmployeesView';
import { AttendanceView } from './components/AttendanceView';
import { LeaveView } from './components/LeaveView';
import { PayrollView } from './components/PayrollView';
import { AddEmployeeModal, RequestLeaveModal } from './components/Modals';

function App() {
  const [session, setSession] = useState<AuthSession | null>(() => storage.getSession());
  const [profile, setProfile] = useState<Profile | null>(() => storage.getProfile());
  const [activeView, setActiveView] = useState('Overview');

  // Initialize all data from localStorage immediately (zero flicker, 100% persistent)
  const [employees, setEmployees] = useState<Employee[]>(() => storage.getEmployees());
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => storage.getLeaveRequests());
  const [attendance, setAttendance] = useState<Attendance[]>(() => storage.getAttendance());

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync profile if session changes
  useEffect(() => {
    if (session?.user) {
      const userEmail = session.user.email.toLowerCase();
      const isHrEmail =
        session.user.role === 'hr_admin' ||
        userEmail === 'admin@dayflow.co' ||
        userEmail === 'soundharraj122005@gmail.com' ||
        userEmail.includes('admin') ||
        userEmail.includes('hr');

      const role: 'hr_admin' | 'employee' = isHrEmail ? 'hr_admin' : 'employee';
      const name =
        session.user.name ||
        (isHrEmail ? 'Jordan Davis' : 'Olivia Rhye');

      const currentProf: Profile = { name, role };
      setProfile(currentProf);
      storage.setProfile(currentProf);
    }
  }, [session]);

  const userEmail = (
    session?.user?.email ??
    (profile?.role === 'hr_admin' ? 'admin@dayflow.co' : 'employee@dayflow.co')
  ).toLowerCase();

  const isHrAdmin =
    profile?.role === 'hr_admin' ||
    session?.user?.role === 'hr_admin' ||
    userEmail === 'admin@dayflow.co' ||
    userEmail === 'soundharraj122005@gmail.com' ||
    userEmail.includes('admin') ||
    userEmail.includes('hr');

  const displayName =
    profile?.name ??
    (isHrAdmin ? 'Jordan Davis' : 'Olivia Rhye');

  // Identify current logged-in employee record
  const currentEmployee = useMemo(() => {
    if (!employees.length) return null;
    if (isHrAdmin) {
      return (
        employees.find((e) => e.email.toLowerCase() === userEmail.toLowerCase()) ||
        employees.find((e) => e.role.toLowerCase().includes('hr') || e.department === 'People') ||
        employees[1] ||
        employees[0]
      );
    }
    return (
      employees.find((e) => e.email.toLowerCase() === userEmail.toLowerCase()) ||
      employees.find((e) => e.name.toLowerCase() === displayName.toLowerCase()) ||
      employees.find((e) => e.department === 'Design') ||
      employees[0]
    );
  }, [employees, userEmail, displayName, isHrAdmin]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => {
    setToast(message);
  };

  const employeeMap = useMemo(
    () => new Map(employees.map((emp) => [emp.id, emp])),
    [employees]
  );

  const pendingLeaves = leaveRequests.filter((r) => r.status === 'Pending');

  // Sign out
  const handleSignOut = () => {
    storage.clearSession();
    storage.setProfile(null);
    setSession(null);
    setProfile(null);
    showToast('Signed out of Dayflow workspace.');
  };

  // Approve / Reject Leave & persist to localStorage
  const handleUpdateLeaveStatus = (id: string, status: string) => {
    const updatedRequests = leaveRequests.map((req) =>
      req.id === id ? { ...req, status } : req
    );
    setLeaveRequests(updatedRequests);
    storage.setLeaveRequests(updatedRequests);
    showToast(`Leave request ${status.toLowerCase()} successfully.`);
  };

  // Add Employee & persist to localStorage
  const handleAddEmployee = (data: {
    name: string;
    email: string;
    role: string;
    department: string;
    location: string;
  }) => {
    const colors = ['#e07a5f', '#6c8e73', '#7b6d8d', '#d59b54', '#5c7c89', '#ba6a7e', '#1f6f78'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const mockEmp: Employee = {
      id: `emp-${Date.now()}`,
      name: data.name,
      email: data.email,
      role: data.role,
      department: data.department,
      location: data.location,
      avatar_color: randomColor,
      employment_type: 'Full-time',
      status: 'Active',
      joined_on: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    const updatedEmployees = [...employees, mockEmp].sort((a, b) => a.name.localeCompare(b.name));
    setEmployees(updatedEmployees);
    storage.setEmployees(updatedEmployees);
    showToast(`${data.name} added to the company roster.`);
  };

  // Apply for Leave & persist to localStorage
  const handleApplyLeave = (data: {
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => {
    const empId = currentEmployee?.id || employees[0]?.id || 'emp-1';

    const newReq: LeaveRequest = {
      id: `req-${Date.now()}`,
      employee_id: empId,
      leave_type: data.leave_type,
      start_date: data.start_date,
      end_date: data.end_date,
      reason: data.reason,
      status: 'Pending',
      created_at: new Date().toISOString(),
    };

    const updatedRequests = [newReq, ...leaveRequests];
    setLeaveRequests(updatedRequests);
    storage.setLeaveRequests(updatedRequests);
    showToast('Leave application submitted for approval.');
  };

  // Clock in with exact timestamping & full localStorage persistence
  const handleClockIn = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const empId = currentEmployee?.id || employees[0]?.id || 'emp-1';
    const todayDate = now.toISOString().split('T')[0];

    let updatedAttendance: Attendance[];
    const existingIndex = attendance.findIndex((a) => a.employee_id === empId);

    if (existingIndex >= 0) {
      updatedAttendance = attendance.map((a, idx) =>
        idx === existingIndex
          ? { ...a, status: 'Present', check_in: timeStr, check_out: null, attendance_date: todayDate }
          : a
      );
    } else {
      const newRecord: Attendance = {
        id: `att-${Date.now()}`,
        employee_id: empId,
        status: 'Present',
        check_in: timeStr,
        check_out: null,
        hours: 0,
        attendance_date: todayDate,
      };
      updatedAttendance = [...attendance, newRecord];
    }

    setAttendance(updatedAttendance);
    storage.setAttendance(updatedAttendance);
    storage.setClockState({
      isClockedIn: true,
      check_in: timeStr,
      check_out: null,
      checkInTimestamp: Date.now(),
      email: userEmail,
      date: todayDate,
    });

    showToast(`Clocked in at ${timeStr}. Real-time shift tracking active!`);
  };

  // Clock out with calculated hours & full localStorage persistence
  const handleClockOut = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const empId = currentEmployee?.id || employees[0]?.id || 'emp-1';

    const currentRecord = attendance.find((a) => a.employee_id === empId);
    let calculatedHours = 8.5;

    if (currentRecord?.check_in) {
      const match = currentRecord.check_in.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
      if (match) {
        let hrs = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const mer = match[4];
        if (mer) {
          if (mer.toUpperCase() === 'PM' && hrs < 12) hrs += 12;
          if (mer.toUpperCase() === 'AM' && hrs === 12) hrs = 0;
        }
        const checkInDate = new Date();
        checkInDate.setHours(hrs, mins, 0, 0);
        const diffMs = Math.max(0, now.getTime() - checkInDate.getTime());
        calculatedHours = parseFloat((diffMs / 3600000).toFixed(2));
      }
    }

    const updatedAttendance = attendance.map((a) =>
      a.employee_id === empId
        ? { ...a, status: 'Present', check_out: timeStr, hours: calculatedHours }
        : a
    );

    setAttendance(updatedAttendance);
    storage.setAttendance(updatedAttendance);
    storage.setClockState({
      isClockedIn: false,
      check_in: currentRecord?.check_in || '09:00:00 AM',
      check_out: timeStr,
      checkInTimestamp: null,
      email: userEmail,
      date: now.toISOString().split('T')[0],
      hours: calculatedHours,
    });

    showToast(`Clocked out at ${timeStr}. Total shift recorded: ${calculatedHours}h.`);
  };

  if (!session) {
    return (
      <LoginPage
        onAuthed={() => {
          const currentSession = storage.getSession();
          const currentProfile = storage.getProfile();
          setSession(currentSession);
          setProfile(currentProfile);
        }}
      />
    );
  }

  return (
    <div className={`app-shell ${mobileMenuOpen ? 'mobile-nav-open' : ''}`}>
      {/* Sidebar Navigation with Fixed Clean Left-Corner Indicator & Sign Out */}
      <Sidebar
        activeView={activeView}
        setActiveView={(v) => {
          setActiveView(v);
          setMobileMenuOpen(false);
        }}
        profile={profile}
        onSignOut={handleSignOut}
        pendingLeaveCount={pendingLeaves.length}
      />

      {/* Main App Workspace */}
      <main className="main-content">
        {/* Top Navigation Bar with Live Sync, Search, Notifications, and Profile/Logout */}
        <Navbar
          activeView={activeView}
          search={search}
          setSearch={setSearch}
          profile={profile}
          userEmail={userEmail}
          onSignOut={handleSignOut}
          pendingLeaveCount={pendingLeaves.length}
          onNavigate={(v) => setActiveView(v)}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        {/* Page Views Container */}
        <section className="page-content">
          {activeView === 'Overview' && (
            isHrAdmin ? (
              <AdminOverview
                employees={employees}
                attendance={attendance}
                leaveRequests={leaveRequests}
                onAddEmployee={() => setShowAddModal(true)}
                onApproveLeave={(id) => handleUpdateLeaveStatus(id, 'Approved')}
                onRejectLeave={(id) => handleUpdateLeaveStatus(id, 'Rejected')}
                onNavigate={(v) => setActiveView(v)}
                displayName={displayName}
              />
            ) : (
              <EmployeeOverview
                currentEmployee={currentEmployee}
                attendanceRecords={attendance}
                leaveRequests={leaveRequests}
                allEmployees={employees}
                onRequestLeave={() => setShowLeaveModal(true)}
                onClockIn={handleClockIn}
                onClockOut={handleClockOut}
                onNavigate={(v) => setActiveView(v)}
                displayName={displayName}
              />
            )
          )}

          {(activeView === 'Employees' || activeView === 'Team') && (
            <EmployeesView
              employees={employees}
              currentEmployee={currentEmployee}
              onAddEmployee={() => setShowAddModal(true)}
              search={search}
              setSearch={setSearch}
              isHrAdmin={isHrAdmin}
            />
          )}

          {activeView === 'Attendance' && (
            <AttendanceView
              employees={employees}
              attendance={attendance}
              isHrAdmin={isHrAdmin}
              currentEmployee={currentEmployee}
            />
          )}

          {activeView === 'Leave requests' && (
            <LeaveView
              requests={leaveRequests}
              employeeMap={employeeMap}
              onUpdate={handleUpdateLeaveStatus}
              isHrAdmin={isHrAdmin}
              onRequestLeave={() => setShowLeaveModal(true)}
              currentEmployee={currentEmployee}
            />
          )}

          {activeView === 'Payroll' && (
            <PayrollView
              employees={employees}
              attendance={attendance}
              leaveRequests={leaveRequests}
              isHrAdmin={isHrAdmin}
              currentEmployee={currentEmployee}
              onTriggerToast={showToast}
            />
          )}
        </section>
      </main>

      {/* Modals */}
      <AddEmployeeModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddEmployee}
      />

      <RequestLeaveModal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        onSubmit={handleApplyLeave}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="toast animate-bounce-in">
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Loading Progress Bar */}
      {loading && <div className="loading-bar" />}
    </div>
  );
}

export default App;
