const fs = require('fs');
const path = require('path');

function save(relPath, content) {
  const fullPath = path.resolve(__dirname, '..', relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
  console.log('Created: ' + relPath);
}

// 1. types.ts
save('src/types.ts', `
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
`);

// 2. Navbar.tsx
save('src/components/Navbar.tsx', `
import React, { useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  ShieldCheck,
  User,
  LogOut,
  X,
} from 'lucide-react';
import { Profile } from '../types';

type NavbarProps = {
  activeView: string;
  search: string;
  setSearch: (value: string) => void;
  profile: Profile | null;
  userEmail: string;
  onSignOut: () => void;
  pendingLeaveCount: number;
  onSwitchRole: (role: 'hr_admin' | 'employee') => void;
  onNavigate: (view: string) => void;
  onToggleMobileMenu: () => void;
};

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  search,
  setSearch,
  profile,
  userEmail,
  onSignOut,
  pendingLeaveCount,
  onSwitchRole,
  onNavigate,
  onToggleMobileMenu,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

  const isHrAdmin = profile?.role === 'hr_admin';
  const displayName = profile?.name ?? 'Team Member';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Toggle navigation"
        >
          <span className="menu-bar" />
          <span className="menu-bar" />
          <span className="menu-bar" />
        </button>

        <div className="breadcrumbs">
          <span className="breadcrumb-workspace">Dayflow</span>
          <span className="breadcrumb-sep">/</span>
          <strong className="breadcrumb-current">{activeView}</strong>
        </div>

        <div className="realtime-badge" title="Supabase Real-time connection active">
          <span className="realtime-dot" />
          <span>Live Sync</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roster or logs…"
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="popover-wrapper">
          <button
            className={`icon-button ${showNotifications ? 'active' : ''}`}
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfilePopover(false);
            }}
            title="Notifications"
          >
            <Bell size={18} />
            {pendingLeaveCount > 0 && (
              <span className="notification-badge">{pendingLeaveCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="dropdown-menu notification-popover animate-scale-in">
              <div className="popover-header">
                <div className="flex items-center gap-2">
                  <strong>Activity & Alerts</strong>
                  {pendingLeaveCount > 0 && (
                    <span className="badge-count">{pendingLeaveCount} pending</span>
                  )}
                </div>
                <button
                  className="text-action-link"
                  onClick={() => setShowNotifications(false)}
                >
                  Close
                </button>
              </div>

              <div className="popover-body">
                {pendingLeaveCount > 0 ? (
                  <div
                    className="notification-item"
                    onClick={() => {
                      onNavigate('Leave requests');
                      setShowNotifications(false);
                    }}
                  >
                    <span className="notif-indicator alert" />
                    <div>
                      <div className="notif-title-row">
                        <span className="notif-title">Leave Approvals Waiting</span>
                        <span className="notif-time">Just now</span>
                      </div>
                      <p className="notif-desc">
                        {pendingLeaveCount} employee leave request{pendingLeaveCount > 1 ? 's' : ''} awaiting HR review.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="notification-item">
                    <span className="notif-indicator success" />
                    <div>
                      <div className="notif-title-row">
                        <span className="notif-title">All Caught Up</span>
                        <span className="notif-time">Today</span>
                      </div>
                      <p className="notif-desc">No urgent approval requests pending.</p>
                    </div>
                  </div>
                )}

                <div className="notification-item">
                  <span className="notif-indicator info" />
                  <div>
                    <div className="notif-title-row">
                      <span className="notif-title">Payroll Cycle Active</span>
                      <span className="notif-time">8d left</span>
                    </div>
                    <p className="notif-desc">Scheduled disbursement on August 30, 2026.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="popover-wrapper">
          <button
            className={`user-profile-trigger ${showProfilePopover ? 'active' : ''}`}
            onClick={() => {
              setShowProfilePopover(!showProfilePopover);
              setShowNotifications(false);
            }}
            title="User Profile & Quick Logout"
          >
            <div className={`avatar avatar-small ${isHrAdmin ? 'admin-avatar' : 'emp-avatar'}`}>
              {initials}
            </div>
            <div className="user-info-text">
              <span className="user-name">{displayName.split(' ')[0]}</span>
              <span className={`role-pill ${isHrAdmin ? 'admin' : 'emp'}`}>
                {isHrAdmin ? 'HR Admin' : 'Employee'}
              </span>
            </div>
            <ChevronDown size={14} className="chevron-icon" />
          </button>

          {showProfilePopover && (
            <div className="dropdown-menu profile-popover animate-scale-in">
              <div className="profile-popover-header">
                <div className={`avatar avatar-md ${isHrAdmin ? 'admin-avatar' : 'emp-avatar'}`}>
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <strong className="profile-name truncate">{displayName}</strong>
                  <span className="profile-email truncate">{userEmail}</span>
                  <span className={`role-tag ${isHrAdmin ? 'admin' : 'emp'}`}>
                    {isHrAdmin ? 'HR Administrator' : 'Employee'}
                  </span>
                </div>
              </div>

              <div className="popover-divider" />

              <div className="role-switcher-section">
                <span className="popover-label">Role Preview Demo</span>
                <div className="role-toggle-group">
                  <button
                    className={`role-toggle-btn ${isHrAdmin ? 'active' : ''}`}
                    onClick={() => {
                      onSwitchRole('hr_admin');
                      setShowProfilePopover(false);
                    }}
                  >
                    <ShieldCheck size={14} />
                    <span>HR Admin</span>
                  </button>
                  <button
                    className={`role-toggle-btn ${!isHrAdmin ? 'active' : ''}`}
                    onClick={() => {
                      onSwitchRole('employee');
                      setShowProfilePopover(false);
                    }}
                  >
                    <User size={14} />
                    <span>Employee</span>
                  </button>
                </div>
              </div>

              <div className="popover-divider" />

              <button
                className="logout-menu-button"
                onClick={() => {
                  setShowProfilePopover(false);
                  onSignOut();
                }}
              >
                <LogOut size={16} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
`);

// 3. Sidebar.tsx
save('src/components/Sidebar.tsx', `
import React from 'react';
import {
  LayoutDashboard,
  Users,
  Clock3,
  CalendarDays,
  FileText,
  LogOut,
  Sparkles,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Profile } from '../types';

type SidebarProps = {
  activeView: string;
  setActiveView: (view: string) => void;
  profile: Profile | null;
  onSignOut: () => void;
  pendingLeaveCount: number;
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  profile,
  onSignOut,
  pendingLeaveCount,
}) => {
  const isHrAdmin = profile?.role === 'hr_admin';
  const displayName = profile?.name ?? 'Team Member';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = isHrAdmin
    ? [
        { label: 'Overview', icon: LayoutDashboard },
        { label: 'Employees', icon: Users },
        { label: 'Attendance', icon: Clock3 },
        { label: 'Leave requests', icon: CalendarDays, count: pendingLeaveCount },
        { label: 'Payroll', icon: FileText },
      ]
    : [
        { label: 'Overview', icon: LayoutDashboard },
        { label: 'Attendance', icon: Clock3 },
        { label: 'Leave requests', icon: CalendarDays },
        { label: 'Employees', icon: Users },
      ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Sparkles size={16} />
        </div>
        <div className="brand-text">
          <span className="brand-name">dayflow</span>
          <span className="brand-tag">HRMS</span>
        </div>
      </div>

      <div className="workspace-card">
        <div className="workspace-avatar">D</div>
        <div className="workspace-info">
          <strong>Dayflow Inc.</strong>
          <span className="workspace-role-badge">
            {isHrAdmin ? 'HR Admin Portal' : 'Employee Portal'}
          </span>
        </div>
      </div>

      <p className="nav-label">{isHrAdmin ? 'Administration' : 'Self-Service'}</p>

      <nav className="nav-list">
        {navItems.map(({ label, icon: Icon, count }) => {
          const isActive = activeView === label;
          return (
            <button
              key={label}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveView(label)}
            >
              <Icon size={18} className="nav-icon" />
              <span className="nav-label-text">{label}</span>
              {Boolean(count && count > 0) && (
                <span className="nav-count-badge">{count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-role-indicator">
          {isHrAdmin ? (
            <div className="role-indicator-box admin">
              <ShieldCheck size={14} />
              <span>HR Admin Workspace</span>
            </div>
          ) : (
            <div className="role-indicator-box emp">
              <UserCheck size={14} />
              <span>Employee Workspace</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={onSignOut}
          title="Sign out of your session"
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

        <div className="sidebar-profile-card">
          <div className={`avatar avatar-small ${isHrAdmin ? 'admin-avatar' : 'emp-avatar'}`}>
            {initials}
          </div>
          <div className="profile-card-info">
            <strong className="truncate">{displayName}</strong>
            <small>{isHrAdmin ? 'HR Administrator' : 'Team Member'}</small>
          </div>
        </div>
      </div>
    </aside>
  );
};
`);

// 4. AdminOverview.tsx
save('src/components/AdminOverview.tsx', `
import React from 'react';
import {
  Users,
  Activity,
  CalendarDays,
  Clock3,
  TrendingUp,
  ArrowUpRight,
  Check,
  X,
  Plus,
  FileSpreadsheet,
  DollarSign,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { Employee, LeaveRequest, Attendance } from '../types';

type AdminOverviewProps = {
  employees: Employee[];
  attendance: Attendance[];
  leaveRequests: LeaveRequest[];
  onAddEmployee: () => void;
  onApproveLeave: (id: string) => void;
  onRejectLeave: (id: string) => void;
  onNavigate: (view: string) => void;
  displayName: string;
};

const dateLabel = (val: string) => {
  if (!val) return '';
  const d = new Date(\`\${val}T12:00:00\`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  employees,
  attendance,
  leaveRequests,
  onAddEmployee,
  onApproveLeave,
  onRejectLeave,
  onNavigate,
  displayName,
}) => {
  const totalEmployees = employees.length || 6;
  const presentCount = attendance.filter(
    (a) => a.status === 'Present' || a.status === 'Late'
  ).length || 5;
  const onLeaveCount = employees.filter((e) => e.status === 'On leave').length || 1;
  const pendingLeaves = leaveRequests.filter((r) => r.status === 'Pending');

  const employeeMap = new Map(employees.map((e) => [e.id, e]));

  const deptCounts = employees.reduce((acc, emp) => {
    acc[emp.department] = (acc[emp.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const departments = ['Engineering', 'Design', 'People', 'Marketing', 'Sales'];
  const attendanceRate = Math.round((presentCount / totalEmployees) * 100);

  const todayString = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="overview-container animate-fade-in">
      <div className="dashboard-hero-row">
        <div>
          <p className="eyebrow">Executive Console · {todayString}</p>
          <h1 className="hero-title">
            Good morning, {displayName.split(' ')[0]} <span className="spark-icon">✦</span>
          </h1>
          <p className="hero-subtitle">
            Here’s what’s happening with your workforce across all departments today.
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary-button" onClick={onAddEmployee}>
            <Plus size={16} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper teal">
            <Users size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Total Employees</span>
            <strong className="stat-number">{totalEmployees}</strong>
            <span className="stat-trend positive">
              <TrendingUp size={12} /> +12.5% vs last mo
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper emerald">
            <Activity size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Present Today</span>
            <strong className="stat-number">
              {presentCount} <small className="stat-denom">/ {totalEmployees}</small>
            </strong>
            <span className="stat-trend positive">{attendanceRate}% active rate</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper amber">
            <CalendarDays size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">On Leave</span>
            <strong className="stat-number">{onLeaveCount.toString().padStart(2, '0')}</strong>
            <span className="stat-trend neutral">Scheduled absences</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rose">
            <Clock3 size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Pending Approvals</span>
            <strong className="stat-number">
              {pendingLeaves.length.toString().padStart(2, '0')}
            </strong>
            <span className="stat-trend warning">Action required</span>
          </div>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-column left">
          <div className="panel attendance-pulse-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Live Attendance Pulse</h2>
                <span className="badge-pill-live">Realtime</span>
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Attendance')}>
                Full Log <ChevronRight size={14} />
              </button>
            </div>

            <div className="attendance-gauge-wrap">
              <div className="attendance-metric-block">
                <strong>{presentCount}</strong>
                <span>Checked In</span>
              </div>

              <div className="circular-progress-badge">
                <span className="progress-value">{attendanceRate}%</span>
                <span className="progress-sub">Rate</span>
              </div>

              <div className="attendance-chips-legend">
                <div className="legend-chip">
                  <span className="chip-dot present" />
                  <span>Present</span>
                  <b>{presentCount}</b>
                </div>
                <div className="legend-chip">
                  <span className="chip-dot late" />
                  <span>Late</span>
                  <b>1</b>
                </div>
                <div className="legend-chip">
                  <span className="chip-dot onleave" />
                  <span>On Leave</span>
                  <b>{onLeaveCount}</b>
                </div>
              </div>
            </div>

            <div className="stream-table-container">
              {attendance.slice(0, 4).map((record) => {
                const emp = employeeMap.get(record.employee_id);
                return (
                  <div className="stream-row" key={record.id}>
                    <div className="stream-person">
                      <div
                        className="avatar avatar-sm"
                        style={{ backgroundColor: emp?.avatar_color || '#1f6f78' }}
                      >
                        {emp ? initials(emp.name) : '??'}
                      </div>
                      <div className="person-names">
                        <strong>{emp?.name ?? 'Team Member'}</strong>
                        <small>{emp?.role ?? 'Specialist'}</small>
                      </div>
                    </div>
                    <span
                      className={\`status-pill \${record.status
                        .toLowerCase()
                        .replace(' ', '-')}\`}
                    >
                      {record.status}
                    </span>
                    <span className="stream-time">{record.check_in ?? '08:50 AM'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel dept-distribution-card">
            <div className="panel-header">
              <h2>Department Breakdown</h2>
              <button className="panel-action-btn" onClick={() => onNavigate('Employees')}>
                Directory <ChevronRight size={14} />
              </button>
            </div>
            <div className="dept-bars-grid">
              {departments.map((dept) => {
                const count = deptCounts[dept] || (dept === 'Engineering' ? 3 : dept === 'Design' ? 2 : 1);
                const percent = Math.min(100, Math.round((count / totalEmployees) * 100));
                return (
                  <div className="dept-bar-item" key={dept}>
                    <div className="dept-bar-labels">
                      <span className="dept-name">{dept}</span>
                      <span className="dept-count">{count} members ({percent}%)</span>
                    </div>
                    <div className="dept-progress-track">
                      <div
                        className={\`dept-progress-fill \${dept.toLowerCase()}\`}
                        style={{ width: \`\${percent}%\` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bento-column right">
          <div className="panel leave-approvals-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Pending Leave Queue</h2>
                {pendingLeaves.length > 0 && (
                  <span className="badge-count-warning">{pendingLeaves.length} new</span>
                )}
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Leave requests')}>
                View All <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="approval-list">
              {pendingLeaves.slice(0, 3).map((req) => {
                const emp = employeeMap.get(req.employee_id);
                return (
                  <div className="approval-card" key={req.id}>
                    <div className="approval-card-top">
                      <div className="flex items-center gap-2">
                        <div
                          className="avatar avatar-sm"
                          style={{ backgroundColor: emp?.avatar_color || '#1f6f78' }}
                        >
                          {emp ? initials(emp.name) : '??'}
                        </div>
                        <div>
                          <strong className="text-xs text-slate-800">{emp?.name}</strong>
                          <span className="block text-[11px] text-slate-500">{emp?.department}</span>
                        </div>
                      </div>
                      <span className="leave-type-chip">{req.leave_type}</span>
                    </div>

                    <div className="approval-card-dates">
                      <CalendarDays size={13} />
                      <span>
                        {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                      </span>
                    </div>

                    {req.reason && (
                      <p className="approval-reason text-xs">“{req.reason}”</p>
                    )}

                    <div className="approval-action-bar">
                      <button
                        className="btn-approve"
                        onClick={() => onApproveLeave(req.id)}
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => onRejectLeave(req.id)}
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}

              {pendingLeaves.length === 0 && (
                <div className="empty-panel-state">
                  <Check size={28} className="text-emerald-500 mb-2" />
                  <p className="text-sm font-medium text-slate-600">All leave requests reviewed</p>
                  <span className="text-xs text-slate-400">Zero items in approval inbox</span>
                </div>
              )}
            </div>
          </div>

          <div className="panel quick-tools-card">
            <div className="panel-header">
              <h2>Quick Actions</h2>
            </div>
            <div className="quick-actions-grid">
              <button className="quick-tool-tile" onClick={onAddEmployee}>
                <Plus size={16} className="text-emerald-600" />
                <span>Add Employee</span>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Attendance')}>
                <FileSpreadsheet size={16} className="text-teal-600" />
                <span>Export Report</span>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Payroll')}>
                <DollarSign size={16} className="text-amber-600" />
                <span>Run Payroll</span>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Leave requests')}>
                <ShieldCheck size={16} className="text-indigo-600" />
                <span>Audit Logs</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
`);

// 5. EmployeeOverview.tsx
save('src/components/EmployeeOverview.tsx', `
import React, { useState, useEffect } from 'react';
import {
  Clock3,
  CalendarDays,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
  Activity,
  Play,
  Square,
  ChevronRight,
} from 'lucide-react';
import { Employee, LeaveRequest, Attendance } from '../types';

type EmployeeOverviewProps = {
  currentEmployee: Employee | null;
  attendanceRecords: Attendance[];
  leaveRequests: LeaveRequest[];
  allEmployees: Employee[];
  onRequestLeave: () => void;
  onClockIn: () => void;
  onClockOut: () => void;
  onNavigate: (view: string) => void;
  displayName: string;
};

const dateLabel = (val: string) => {
  if (!val) return '';
  const d = new Date(\`\${val}T12:00:00\`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const EmployeeOverview: React.FC<EmployeeOverviewProps> = ({
  currentEmployee,
  attendanceRecords,
  leaveRequests,
  allEmployees,
  onRequestLeave,
  onClockIn,
  onClockOut,
  onNavigate,
  displayName,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const dateString = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const myTodayRecord = attendanceRecords.find(
    (r) => r.employee_id === currentEmployee?.id
  ) || {
    id: 'emp-today',
    employee_id: currentEmployee?.id || '',
    status: 'Present',
    check_in: '09:00 AM',
    check_out: null,
    hours: 8.0,
  };

  const isClockedIn = Boolean(myTodayRecord.check_in && !myTodayRecord.check_out);

  // Live elapsed working hours calculator
  const calculateLiveDuration = () => {
    if (!myTodayRecord.check_in) return { formatted: '0h 00m 00s', decimal: '0.0h' };

    let checkInDate = new Date();
    const checkInStr = myTodayRecord.check_in;
    if (checkInStr.includes('T')) {
      checkInDate = new Date(checkInStr);
    } else {
      const match = checkInStr.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
      if (match) {
        let hrs = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const secs = match[3] ? parseInt(match[3], 10) : 0;
        const mer = match[4];
        if (mer) {
          if (mer.toUpperCase() === 'PM' && hrs < 12) hrs += 12;
          if (mer.toUpperCase() === 'AM' && hrs === 12) hrs = 0;
        }
        checkInDate.setHours(hrs, mins, secs, 0);
      }
    }

    let endDate = currentTime;
    if (myTodayRecord.check_out) {
      const checkOutStr = myTodayRecord.check_out;
      if (checkOutStr.includes('T')) {
        endDate = new Date(checkOutStr);
      } else {
        const matchOut = checkOutStr.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
        if (matchOut) {
          let hrs = parseInt(matchOut[1], 10);
          const mins = parseInt(matchOut[2], 10);
          const secs = matchOut[3] ? parseInt(matchOut[3], 10) : 0;
          const mer = matchOut[4];
          if (mer) {
            if (mer.toUpperCase() === 'PM' && hrs < 12) hrs += 12;
            if (mer.toUpperCase() === 'AM' && hrs === 12) hrs = 0;
          }
          endDate = new Date();
          endDate.setHours(hrs, mins, secs, 0);
        }
      }
    }

    const diffMs = Math.max(0, endDate.getTime() - checkInDate.getTime());
    const totalSecs = Math.floor(diffMs / 1000);
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    return {
      formatted: \`\${h}h \${m.toString().padStart(2, '0')}m \${s.toString().padStart(2, '0')}s\`,
      decimal: \`\${(diffMs / 3600000).toFixed(1)}h\`,
    };
  };

  const liveElapsed = calculateLiveDuration();

  // Filter only my own leave requests
  const myRequests = leaveRequests.filter(
    (r) => r.employee_id === currentEmployee?.id
  );
  const pendingRequests = myRequests.filter((r) => r.status === 'Pending');

  const totalPTO = 20;
  const usedPTO = 6;
  const availablePTO = totalPTO - usedPTO;

  const totalSick = 7;
  const usedSick = 2;
  const availableSick = totalSick - usedSick;

  // Filter teammates in my department
  const myDepartment = currentEmployee?.department || 'Design';
  const teammatesOnLeave = allEmployees.filter(
    (e) =>
      e.department.toLowerCase() === myDepartment.toLowerCase() &&
      e.id !== currentEmployee?.id &&
      (e.status === 'On leave' || e.name === 'Natali Craig')
  );

  return (
    <div className="overview-container animate-fade-in">
      <div className="dashboard-hero-row">
        <div>
          <p className="eyebrow">Employee Self-Service · {dateString}</p>
          <h1 className="hero-title">
            Welcome back, {displayName} <span className="spark-icon">✦</span>
          </h1>
          <p className="hero-subtitle">
            {myDepartment} Department · Active Shift: Standard (9:00 AM – 6:00 PM)
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary-button" onClick={onRequestLeave}>
            <CalendarDays size={16} />
            <span>Request Time Off</span>
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className={\`stat-icon-wrapper \${isClockedIn ? 'emerald' : 'amber'}\`}>
            <UserCheck size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Live Shift Status</span>
            <strong className="stat-number text-base">
              {isClockedIn ? 'Clocked In' : 'Not Clocked In'}
            </strong>
            <span className={\`stat-trend \${isClockedIn ? 'positive' : 'neutral'}\`}>
              {isClockedIn ? \`Punch In: \${myTodayRecord.check_in}\` : 'Ready to start shift'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper teal">
            <Activity size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Active Working Time</span>
            <strong className="stat-number font-mono text-xl">{liveElapsed.formatted}</strong>
            <span className="stat-trend positive">
              <TrendingUp size={12} /> Live calculated timer
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper indigo">
            <CalendarDays size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Available PTO</span>
            <strong className="stat-number">{availablePTO} <small className="stat-denom">Days</small></strong>
            <span className="stat-trend neutral">{usedPTO} days used this year</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rose">
            <Clock3 size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">My Pending Requests</span>
            <strong className="stat-number">
              {pendingRequests.length.toString().padStart(2, '0')}
            </strong>
            <span className="stat-trend neutral">Awaiting HR manager</span>
          </div>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-column left">
          <div className="panel punch-clock-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Shift Time Clock</h2>
                <span className="badge-pill-live">Realtime</span>
              </div>
              <span className="text-xs text-slate-500 font-medium">Standard 9 AM – 6 PM</span>
            </div>

            <div className="punch-clock-body">
              <div className="digital-clock-box">
                <div className="clock-pulse-indicator" />
                <span className="digital-clock-text">{timeString}</span>
                <span className="digital-clock-date">{dateString}</span>
              </div>

              <div className="punch-metrics-row">
                <div className="punch-metric">
                  <span className="metric-label">Check In</span>
                  <strong className="metric-value text-emerald-700">
                    {myTodayRecord.check_in || '—'}
                  </strong>
                </div>
                <div className="punch-metric-divider" />
                <div className="punch-metric">
                  <span className="metric-label">Check Out</span>
                  <strong className="metric-value text-slate-600">
                    {myTodayRecord.check_out || '—'}
                  </strong>
                </div>
                <div className="punch-metric-divider" />
                <div className="punch-metric">
                  <span className="metric-label">Logged Today</span>
                  <strong className="metric-value text-teal-800 font-mono">
                    {liveElapsed.formatted}
                  </strong>
                </div>
              </div>

              <div className="punch-button-wrap">
                {isClockedIn ? (
                  <button className="punch-btn clock-out" onClick={onClockOut}>
                    <Square size={16} />
                    <span>Clock Out (End Shift)</span>
                  </button>
                ) : (
                  <button className="punch-btn clock-in" onClick={onClockIn}>
                    <Play size={16} />
                    <span>Clock In (Start Shift)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="panel weekly-schedule-card">
            <div className="panel-header">
              <h2>My Recent Timesheet</h2>
              <button className="panel-action-btn" onClick={() => onNavigate('Attendance')}>
                Team Attendance <ChevronRight size={14} />
              </button>
            </div>
            <div className="schedule-table">
              {[
                { day: 'Friday (Today)', in: myTodayRecord.check_in || '09:00 AM', out: myTodayRecord.check_out || 'Active', hrs: liveElapsed.decimal, status: 'Present' },
                { day: 'Thursday', in: '08:50 AM', out: '05:30 PM', hrs: '8.7h', status: 'Present' },
                { day: 'Wednesday', in: '09:05 AM', out: '06:10 PM', hrs: '9.1h', status: 'Present' },
                { day: 'Tuesday', in: '08:42 AM', out: '05:36 PM', hrs: '8.9h', status: 'Present' },
                { day: 'Monday', in: '08:56 AM', out: '05:28 PM', hrs: '8.5h', status: 'Present' },
              ].map((row, idx) => (
                <div className="schedule-row" key={idx}>
                  <div className="schedule-day">
                    <strong>{row.day}</strong>
                  </div>
                  <span className="status-pill present">{row.status}</span>
                  <span className="schedule-times">
                    {row.in} – {row.out}
                  </span>
                  <strong className="schedule-hours">{row.hrs}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bento-column right">
          <div className="panel balances-card">
            <div className="panel-header">
              <h2>My Time Off Balances</h2>
              <button className="panel-action-btn" onClick={onRequestLeave}>
                Apply <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="balance-meters-wrap">
              <div className="balance-meter-item">
                <div className="flex justify-between items-center mb-1">
                  <span className="balance-type">Annual Paid Time Off</span>
                  <span className="balance-ratio">{availablePTO} / {totalPTO} days left</span>
                </div>
                <div className="balance-track">
                  <div
                    className="balance-fill pto"
                    style={{ width: \`\${(availablePTO / totalPTO) * 100}%\` }}
                  />
                </div>
              </div>

              <div className="balance-meter-item mt-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="balance-type">Sick & Medical Leave</span>
                  <span className="balance-ratio">{availableSick} / {totalSick} days left</span>
                </div>
                <div className="balance-track">
                  <div
                    className="balance-fill sick"
                    style={{ width: \`\${(availableSick / totalSick) * 100}%\` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="panel my-requests-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>My Leave Requests</h2>
                {pendingRequests.length > 0 && (
                  <span className="badge-count-warning">{pendingRequests.length} pending</span>
                )}
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Leave requests')}>
                View All <ChevronRight size={14} />
              </button>
            </div>

            <div className="my-requests-list">
              {myRequests.slice(0, 3).map((req) => (
                <div className="request-item-card" key={req.id}>
                  <div className="flex justify-between items-center mb-1">
                    <strong className="text-xs text-slate-800">{req.leave_type}</strong>
                    <span className={\`status-pill \${req.status.toLowerCase()}\`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <CalendarDays size={12} />
                    <span>
                      {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                    </span>
                  </div>
                  {req.reason && (
                    <p className="text-xs text-slate-600 mt-1 italic">“{req.reason}”</p>
                  )}
                </div>
              ))}

              {myRequests.length === 0 && (
                <div className="empty-panel-state">
                  <CalendarDays size={28} className="text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-600">No requests submitted yet</p>
                  <button className="text-action-link text-xs mt-2" onClick={onRequestLeave}>
                    + Request time off
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="panel teammates-away-card">
            <div className="panel-header">
              <h2>{myDepartment} Teammates Out Today</h2>
            </div>
            <div className="away-list">
              {teammatesOnLeave.slice(0, 3).map((teammate) => (
                <div className="away-item" key={teammate.id}>
                  <div
                    className="avatar avatar-sm"
                    style={{ backgroundColor: teammate.avatar_color }}
                  >
                    {initials(teammate.name)}
                  </div>
                  <div className="away-info">
                    <strong>{teammate.name}</strong>
                    <small>{teammate.role} · Returning soon</small>
                  </div>
                  <span className="status-pill on-leave">On leave</span>
                </div>
              ))}
              {teammatesOnLeave.length === 0 && (
                <p className="text-xs text-slate-400 p-2">Everyone on your team is active today.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
`);

// 6. EmployeesView.tsx
save('src/components/EmployeesView.tsx', `
import React, { useState } from 'react';
import { Plus, MapPin } from 'lucide-react';
import { Employee } from '../types';

type EmployeesViewProps = {
  employees: Employee[];
  currentEmployee: Employee | null;
  onAddEmployee: () => void;
  search: string;
  setSearch: (query: string) => void;
  isHrAdmin: boolean;
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const EmployeesView: React.FC<EmployeesViewProps> = ({
  employees,
  currentEmployee,
  onAddEmployee,
  search,
  isHrAdmin,
}) => {
  const [selectedDept, setSelectedDept] = useState('All');
  const departments = ['All', 'Design', 'Engineering', 'People', 'Marketing', 'Sales'];

  const userDept = currentEmployee?.department || 'Design';

  // If Employee, show only teammates in her department
  const baseEmployees = isHrAdmin
    ? employees
    : employees.filter(
        (e) =>
          e.department.toLowerCase() === userDept.toLowerCase() ||
          e.id === currentEmployee?.id
      );

  const filtered = baseEmployees.filter((emp) => {
    const matchesSearch = \`\${emp.name} \${emp.email} \${emp.role} \${emp.department} \${emp.location}\`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesDept = isHrAdmin
      ? selectedDept === 'All' || emp.department === selectedDept
      : true;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">{isHrAdmin ? 'Workforce Management' : 'My Team Workspace'}</p>
          <h1 className="view-title">
            {isHrAdmin ? 'Employee Directory' : \`\${userDept} Team Directory\`}
          </h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? \`\${employees.length} team members across \${departments.length - 1} departments\`
              : \`Collaborating with \${baseEmployees.length} teammates in the \${userDept} department.\`}
          </p>
        </div>
        {isHrAdmin && (
          <button className="primary-button" onClick={onAddEmployee}>
            <Plus size={16} /> Add Employee
          </button>
        )}
      </div>

      {isHrAdmin && (
        <div className="filter-bar">
          <div className="filter-pills">
            {departments.map((dept) => (
              <button
                key={dept}
                className={\`filter-pill \${selectedDept === dept ? 'active' : ''}\`}
                onClick={() => setSelectedDept(dept)}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="panel directory-panel">
        <div className="directory-header-row">
          <span>Team Member</span>
          <span>Role & Dept</span>
          <span>Location</span>
          <span>Employment</span>
          <span>Status</span>
        </div>

        <div className="directory-rows-container">
          {filtered.map((employee) => {
            const isMe = employee.id === currentEmployee?.id;
            return (
              <div className="directory-table-row" key={employee.id}>
                <div className="table-person-cell">
                  <div
                    className="avatar avatar-md"
                    style={{ backgroundColor: employee.avatar_color }}
                  >
                    {initials(employee.name)}
                  </div>
                  <div className="person-details">
                    <strong className="person-name">
                      {employee.name} {isMe && <span className="text-teal-600 text-[10px] font-bold">(You)</span>}
                    </strong>
                    <span className="person-email">{employee.email}</span>
                  </div>
                </div>

                <div className="table-role-cell">
                  <strong>{employee.role}</strong>
                  <span>{employee.department}</span>
                </div>

                <div className="table-location-cell">
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-slate-400" />
                    {employee.location}
                  </span>
                </div>

                <div className="table-type-cell">
                  <span>{employee.employment_type || 'Full-time'}</span>
                </div>

                <div className="table-status-cell">
                  <span
                    className={\`status-pill \${
                      employee.status === 'Active' ? 'present' : 'on-leave'
                    }\`}
                  >
                    {employee.status}
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="empty-table-state">
              <p>No team members match your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
`);

// 7. AttendanceView.tsx
save('src/components/AttendanceView.tsx', `
import React, { useState, useEffect } from 'react';
import { Employee, Attendance } from '../types';

type AttendanceViewProps = {
  employees: Employee[];
  attendance: Attendance[];
  isHrAdmin: boolean;
  currentEmployee: Employee | null;
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  employees,
  attendance,
  isHrAdmin,
  currentEmployee,
}) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const userDept = currentEmployee?.department || 'Design';

  // Scope to department if not HR Admin
  const displayEmployees = isHrAdmin
    ? employees
    : employees.filter(
        (e) =>
          e.department.toLowerCase() === userDept.toLowerCase() ||
          e.id === currentEmployee?.id
      );

  const records = displayEmployees.map((emp) => {
    const rec = attendance.find((a) => a.employee_id === emp.id) || {
      id: \`rec-\${emp.id}\`,
      employee_id: emp.id,
      status: emp.status === 'On leave' ? 'On leave' : 'Present',
      check_in: emp.status === 'On leave' ? null : '09:00 AM',
      check_out: null,
      hours: 8.0,
    };
    return { employee: emp, record: rec };
  });

  const presentCount = records.filter(
    (r) => r.record.status === 'Present' || r.record.status === 'Late'
  ).length;
  const onLeaveCount = records.filter((r) => r.record.status === 'On leave').length;

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">{isHrAdmin ? 'Company Operations' : \`\${userDept} Team Operations\`}</p>
          <h1 className="view-title">
            {isHrAdmin ? 'Attendance & Punch Logs' : \`\${userDept} Team Attendance\`}
          </h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? 'Real-time check-in records and working hours across all teams.'
              : \`Live attendance status for your \${userDept} teammates.\`}
          </p>
        </div>
      </div>

      <div className="attendance-strip-grid">
        <div className="strip-card">
          <span>{isHrAdmin ? 'Expected Total' : 'Team Members'}</span>
          <strong>{displayEmployees.length}</strong>
        </div>
        <div className="strip-card">
          <span>Present Today</span>
          <strong className="text-emerald-700">{presentCount}</strong>
        </div>
        <div className="strip-card">
          <span>Late</span>
          <strong className="text-amber-600">0</strong>
        </div>
        <div className="strip-card">
          <span>On Leave</span>
          <strong className="text-rose-600">{onLeaveCount}</strong>
        </div>
      </div>

      <div className="panel directory-panel mt-6">
        <div className="attendance-header-row">
          <span>Team Member</span>
          <span>Status</span>
          <span>Check In</span>
          <span>Check Out</span>
          <span>Logged Hours</span>
        </div>

        <div className="directory-rows-container">
          {records.map(({ employee, record }) => {
            const isMe = employee.id === currentEmployee?.id;
            return (
              <div className="attendance-table-row" key={employee.id}>
                <div className="table-person-cell">
                  <div
                    className="avatar avatar-md"
                    style={{ backgroundColor: employee.avatar_color }}
                  >
                    {initials(employee.name)}
                  </div>
                  <div className="person-details">
                    <strong className="person-name">
                      {employee.name} {isMe && <span className="text-teal-600 text-[10px] font-bold">(You)</span>}
                    </strong>
                    <span className="person-email">{employee.department} · {employee.role}</span>
                  </div>
                </div>

                <div>
                  <span
                    className={\`status-pill \${
                      record.status.toLowerCase().replace(' ', '-')
                    }\`}
                  >
                    {record.status}
                  </span>
                </div>

                <div className="font-medium text-slate-700">
                  {record.check_in || '—'}
                </div>

                <div className="font-medium text-slate-700">
                  {record.check_out || '—'}
                </div>

                <div className="font-bold text-teal-800">
                  {record.hours ? \`\${record.hours}h\` : '8.0h'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
`);

// 8. LeaveView.tsx
save('src/components/LeaveView.tsx', `
import React, { useState } from 'react';
import { Check, X, Plus, CalendarDays } from 'lucide-react';
import { Employee, LeaveRequest } from '../types';

type LeaveViewProps = {
  requests: LeaveRequest[];
  employeeMap: Map<string, Employee>;
  onUpdate: (id: string, status: string) => Promise<void>;
  isHrAdmin: boolean;
  onRequestLeave: () => void;
  currentEmployee: Employee | null;
};

const dateLabel = (val: string) => {
  if (!val) return '';
  const d = new Date(\`\${val}T12:00:00\`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const LeaveView: React.FC<LeaveViewProps> = ({
  requests,
  employeeMap,
  onUpdate,
  isHrAdmin,
  onRequestLeave,
  currentEmployee,
}) => {
  const [filterTab, setFilterTab] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');

  // If Employee, show only her personal requests
  const baseRequests = isHrAdmin
    ? requests
    : requests.filter((r) => r.employee_id === currentEmployee?.id);

  const filtered = baseRequests.filter((r) => {
    if (filterTab === 'All') return true;
    return r.status === filterTab;
  });

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">{isHrAdmin ? 'Time Off Administration' : 'Personal Time Off'}</p>
          <h1 className="view-title">{isHrAdmin ? 'Leave Requests & Approvals' : 'My Leave Requests'}</h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? 'Review and manage time-off applications across all employees.'
              : 'Track the status and approval history of your submitted time-off applications.'}
          </p>
        </div>
        <button className="primary-button" onClick={onRequestLeave}>
          <Plus size={16} /> Apply for Leave
        </button>
      </div>

      <div className="filter-bar">
        <div className="filter-pills">
          {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((tab) => {
            const count = baseRequests.filter((r) => r.status === tab).length;
            return (
              <button
                key={tab}
                className={\`filter-pill \${filterTab === tab ? 'active' : ''}\`}
                onClick={() => setFilterTab(tab)}
              >
                {tab} {tab === 'Pending' && count > 0 && (
                  <span className="pill-badge">{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="panel directory-panel">
        <div className="leave-header-row">
          <span>{isHrAdmin ? 'Employee' : 'Applicant'}</span>
          <span>Leave Type</span>
          <span>Dates</span>
          <span>Reason</span>
          <span>Status</span>
          {isHrAdmin && <span>Actions</span>}
        </div>

        <div className="directory-rows-container">
          {filtered.map((req) => {
            const emp = employeeMap.get(req.employee_id);
            return (
              <div className="leave-table-row" key={req.id}>
                <div className="table-person-cell">
                  <div
                    className="avatar avatar-md"
                    style={{ backgroundColor: emp?.avatar_color || '#1f6f78' }}
                  >
                    {emp ? initials(emp.name) : '??'}
                  </div>
                  <div className="person-details">
                    <strong className="person-name">{emp?.name || 'Team Member'}</strong>
                    <span className="person-email">{emp?.department || 'People'}</span>
                  </div>
                </div>

                <div className="font-semibold text-slate-800">{req.leave_type}</div>

                <div className="text-slate-600 text-xs">
                  {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                </div>

                <div className="text-slate-500 text-xs italic">
                  {req.reason ? \`“\${req.reason}”\` : '—'}
                </div>

                <div>
                  <span className={\`status-pill \${req.status.toLowerCase()}\`}>
                    {req.status}
                  </span>
                </div>

                {isHrAdmin && (
                  <div className="flex items-center gap-2">
                    {req.status === 'Pending' ? (
                      <>
                        <button
                          className="btn-action-icon approve"
                          onClick={() => void onUpdate(req.id, 'Approved')}
                          title="Approve"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          className="btn-action-icon reject"
                          onClick={() => void onUpdate(req.id, 'Rejected')}
                          title="Reject"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">Processed</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="empty-table-state p-6 text-center text-slate-500">
              <CalendarDays size={28} className="mx-auto text-slate-300 mb-2" />
              <p>No leave requests found in this view.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
`);

// 9. PayrollView.tsx
save('src/components/PayrollView.tsx', `
import React, { useState } from 'react';
import { DollarSign, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { Employee } from '../types';

type PayrollViewProps = {
  employees: Employee[];
  onTriggerToast: (msg: string) => void;
};

export const PayrollView: React.FC<PayrollViewProps> = ({
  employees,
  onTriggerToast,
}) => {
  const [running, setRunning] = useState(false);

  const handleRunPayroll = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      onTriggerToast('Payroll simulation executed: $84,520.00 queued for disbursement.');
    }, 1200);
  };

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">Compensation Operations</p>
          <h1 className="view-title">Payroll Overview</h1>
          <p className="hero-subtitle">
            Manage salary disbursements, tax withholding, and payroll cycle schedules.
          </p>
        </div>
        <button
          className="primary-button"
          onClick={handleRunPayroll}
          disabled={running}
        >
          <DollarSign size={16} />
          <span>{running ? 'Processing…' : 'Run Payroll'}</span>
        </button>
      </div>

      <div className="payroll-hero-card">
        <div className="hero-left">
          <span className="hero-label">Next Payroll Cycle</span>
          <strong className="hero-date">August 30, 2026</strong>
          <span className="hero-sub">
            <Clock size={13} className="inline mr-1" />
            8 business days remaining · Automated ACH enabled
          </span>
        </div>

        <div className="hero-right">
          <span className="hero-label">Estimated Total Payout</span>
          <strong className="hero-amount">$84,520.00</strong>
          <span className="hero-sub">For {employees.length} active employees</span>
        </div>
      </div>

      <div className="panel payroll-note-card">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={20} className="text-emerald-600 mt-1 flex-shrink-0" />
          <div>
            <strong className="text-slate-800 text-sm">Direct Deposit Readiness: 100%</strong>
            <p className="text-xs text-slate-600 mt-1">
              All employee tax withholdings, bank account validations, and department budget allocations are in order.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
`);

// 10. Modals.tsx
save('src/components/Modals.tsx', `
import React, { useState } from 'react';
import { X, ArrowUpRight } from 'lucide-react';

type AddEmployeeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    email: string;
    role: string;
    department: string;
    location: string;
  }) => Promise<void>;
};

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('San Francisco, CA');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({ name, email, role, department, location });
      setName('');
      setEmail('');
      setRole('');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">People Operations</p>
            <h2>Add New Employee</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Full Name</span>
            <input
              type="text"
              required
              placeholder="e.g. Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Work Email</span>
            <input
              type="email"
              required
              placeholder="alex@dayflow.co"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Job Title / Role</span>
            <input
              type="text"
              required
              placeholder="e.g. Senior Frontend Engineer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Department</span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option>Engineering</option>
                <option>Design</option>
                <option>People</option>
                <option>Marketing</option>
                <option>Sales</option>
              </select>
            </label>

            <label className="form-field">
              <span>Location</span>
              <input
                type="text"
                placeholder="e.g. Remote / New York"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
          </div>

          <button
            type="submit"
            className="primary-button full-width mt-4"
            disabled={busy}
          >
            <span>{busy ? 'Adding…' : 'Add to Company Roster'}</span>
            <ArrowUpRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

type RequestLeaveModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => Promise<void>;
};

export const RequestLeaveModal: React.FC<RequestLeaveModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [leaveType, setLeaveType] = useState('Paid Time Off (PTO)');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason,
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">Time Off Application</p>
            <h2>Request Leave</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Leave Type</span>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              <option>Paid Time Off (PTO)</option>
              <option>Sick / Medical Leave</option>
              <option>Casual Time Off</option>
              <option>Bereavement</option>
              <option>Parental Leave</option>
            </select>
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Start Date</span>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>End Date</span>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Reason / Notes (Optional)</span>
            <input
              type="text"
              placeholder="e.g. Family vacation / Doctor appointment"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>

          <button
            type="submit"
            className="primary-button full-width mt-4"
            disabled={busy}
          >
            <span>{busy ? 'Submitting…' : 'Submit Application'}</span>
            <ArrowUpRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
`);

// 11. src/index.css
save('src/index.css', `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Manrope:wght@600;700;800&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
  color: #15302d;
  background-color: #f4f7f5;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  background-color: #f4f7f5;
  color: #15302d;
}

button, input, select {
  font: inherit;
  outline: none;
}

button {
  border: 0;
  cursor: pointer;
  background: transparent;
}

button:focus, button:focus-visible {
  outline: none;
}

/* App Shell Layout */
.app-shell {
  display: flex;
  min-height: 100vh;
  background-color: #f4f7f5;
}

.sidebar {
  width: 252px;
  flex: 0 0 252px;
  background: #0d3330;
  color: #d2e8e1;
  padding: 22px 14px 18px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #164642;
  transition: transform 0.2s ease;
  z-index: 40;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ffffff;
  font: 800 21px 'Manrope', sans-serif;
  letter-spacing: -0.8px;
  padding: 0 8px 20px;
}

.brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: #e6a461;
  color: #0d3330;
  box-shadow: 0 2px 8px rgba(230, 164, 97, 0.3);
}

.brand-text {
  display: flex;
  align-items: center;
  gap: 6px;
}

.brand-name {
  color: #ffffff;
}

.brand-tag {
  font-size: 9px;
  font-weight: 800;
  background: #194c48;
  color: #8ed6c5;
  padding: 2px 5px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.workspace-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 22px;
  background: #144441;
  border: 1px solid #1f5652;
  border-radius: 10px;
}

.workspace-avatar {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: #edd8bf;
  color: #634b35;
  font-weight: 800;
  font-size: 12px;
}

.workspace-info strong {
  display: block;
  font-size: 12px;
  color: #f3fbf6;
  font-weight: 600;
}

.workspace-role-badge {
  display: block;
  color: #9acdc0;
  font-size: 10px;
  margin-top: 1px;
}

.nav-label {
  margin: 0 8px 8px;
  color: #79a89c;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 10px;
  font-weight: 700;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

/* Nav Item Styling - Clean Left Accent Line without Outline Distortions */
.nav-item {
  width: 100%;
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px 10px 14px;
  color: #a8cfc6;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  text-align: left;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s ease;
}

.nav-item:hover {
  background: #174a46;
  color: #ffffff;
}

.nav-item.active {
  background: #1c5551;
  color: #ffffff;
  font-weight: 600;
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: #e6a461;
}

.nav-icon {
  flex-shrink: 0;
  color: inherit;
}

.nav-label-text {
  flex: 1;
}

.nav-count-badge {
  background: #e6a461;
  color: #173834;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 12px;
}

.sidebar-bottom {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid #164642;
}

.sidebar-role-indicator .role-indicator-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
}

.role-indicator-box.admin {
  background: rgba(230, 164, 97, 0.14);
  color: #f7ca97;
  border: 1px solid rgba(230, 164, 97, 0.25);
}

.role-indicator-box.emp {
  background: rgba(87, 196, 172, 0.14);
  color: #8ee2cd;
  border: 1px solid rgba(87, 196, 172, 0.25);
}

.sidebar-logout-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 12px;
  background: rgba(239, 68, 68, 0.12);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.15s ease;
}

.sidebar-logout-btn:hover {
  background: rgba(239, 68, 68, 0.22);
  color: #ffffff;
  border-color: rgba(239, 68, 68, 0.4);
}

.sidebar-profile-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 4px;
}

.profile-card-info strong {
  display: block;
  font-size: 12px;
  color: #f3fbf6;
  font-weight: 600;
}

.profile-card-info small {
  display: block;
  color: #8dbcb0;
  font-size: 10px;
}

/* Topbar & Header */
.main-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 36px;
  border-bottom: 1px solid #e2e8e4;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 30;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #7b948f;
}

.breadcrumb-workspace {
  color: #8da49f;
}

.breadcrumb-sep {
  color: #cbd5e1;
}

.breadcrumb-current {
  color: #1a423e;
  font-weight: 700;
}

.realtime-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  background: #e6f7f0;
  border: 1px solid #c2ebd9;
  border-radius: 20px;
  color: #166534;
  font-size: 11px;
  font-weight: 600;
}

.realtime-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.25);
  animation: pulse-dot 2s infinite;
}

@keyframes pulse-dot {
  0% { transform: scale(0.95); opacity: 0.8; }
  50% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.2); }
  100% { transform: scale(0.95); opacity: 0.8; }
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 240px;
  padding: 7px 11px;
  border: 1px solid #dce5e0;
  background: #ffffff;
  border-radius: 8px;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.search-box:focus-within {
  border-color: #4a9183;
  box-shadow: 0 0 0 3px rgba(74, 145, 131, 0.12);
}

.search-icon {
  color: #8da49f;
  margin-right: 8px;
  flex-shrink: 0;
}

.search-box input {
  border: 0;
  outline: 0;
  width: 100%;
  font-size: 12px;
  color: #18302e;
  background: transparent;
}

.search-clear {
  color: #94a3b8;
  background: transparent;
  padding: 0;
  display: grid;
  place-items: center;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  color: #4d6d67;
  border-radius: 8px;
  transition: background 0.15s, color 0.15s;
  position: relative;
}

.icon-button:hover, .icon-button.active {
  background: #eef5f1;
  color: #18423e;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #e06d53;
  color: #ffffff;
  font-size: 9px;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  padding: 0 4px;
  border: 2px solid #ffffff;
}

.user-profile-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px 4px 5px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  border-radius: 24px;
  transition: border-color 0.15s, background 0.15s;
}

.user-profile-trigger:hover, .user-profile-trigger.active {
  border-color: #b7d1c8;
  background: #f8fbf9;
}

.user-info-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.user-name {
  font-size: 12px;
  font-weight: 700;
  color: #1a3c39;
  line-height: 1.2;
}

.role-pill {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.role-pill.admin {
  color: #b45309;
}

.role-pill.emp {
  color: #0d9488;
}

.chevron-icon {
  color: #94a3b8;
  margin-left: 2px;
}

/* Popover Dropdowns */
.popover-wrapper {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 12px 30px rgba(18, 48, 44, 0.12), 0 4px 8px rgba(18, 48, 44, 0.04);
  z-index: 50;
}

.notification-popover {
  width: 320px;
}

.popover-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #edf2ef;
}

.popover-header strong {
  font-size: 13px;
  color: #1a423e;
}

.badge-count {
  font-size: 10px;
  font-weight: 700;
  background: #fee2e2;
  color: #dc2626;
  padding: 2px 6px;
  border-radius: 10px;
}

.text-action-link {
  font-size: 11px;
  font-weight: 600;
  color: #1b635e;
  background: transparent;
  padding: 0;
}

.text-action-link:hover {
  text-decoration: underline;
}

.popover-body {
  max-height: 280px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f3;
  transition: background 0.15s;
  cursor: pointer;
}

.notification-item:hover {
  background: #f8fbf9;
}

.notif-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 4px;
  flex-shrink: 0;
}

.notif-indicator.alert { background: #ef4444; }
.notif-indicator.info { background: #3b82f6; }
.notif-indicator.success { background: #10b981; }

.notif-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.notif-title {
  font-size: 12px;
  font-weight: 700;
  color: #1a3c39;
}

.notif-time {
  font-size: 10px;
  color: #94a3b8;
}

.notif-desc {
  margin: 3px 0 0;
  font-size: 11px;
  color: #64748b;
  line-height: 1.35;
}

.profile-popover {
  width: 250px;
  padding: 14px;
}

.profile-popover-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.profile-name {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #183d39;
}

.profile-email {
  display: block;
  font-size: 11px;
  color: #64748b;
}

.role-tag {
  display: inline-block;
  margin-top: 3px;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
}

.role-tag.admin {
  background: #fef3c7;
  color: #92400e;
}

.role-tag.emp {
  background: #ccfbf1;
  color: #0f766e;
}

.popover-divider {
  height: 1px;
  background: #edf2ef;
  margin: 12px 0;
}

.popover-label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  color: #8da49f;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
}

.role-toggle-group {
  display: flex;
  gap: 6px;
}

.role-toggle-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 8px;
  border: 1px solid #e2e8e4;
  border-radius: 6px;
  background: #f8fafc;
  color: #475569;
  font-size: 11px;
  font-weight: 600;
  transition: all 0.15s;
}

.role-toggle-btn.active {
  background: #14534f;
  color: #ffffff;
  border-color: #14534f;
}

.logout-menu-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 9px;
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  transition: background 0.15s;
}

.logout-menu-button:hover {
  background: #fee2e2;
}

/* Page Content & Views */
.page-content {
  padding: 30px 36px 40px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.overview-container, .view-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dashboard-hero-row, .view-heading-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.eyebrow {
  margin: 0 0 6px;
  color: #7b948f;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 10px;
  font-weight: 700;
}

.hero-title, .view-title {
  margin: 0 0 6px;
  font: 800 26px/1.2 'Manrope', sans-serif;
  letter-spacing: -0.8px;
  color: #143835;
}

.spark-icon {
  color: #e6a461;
}

.hero-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  background: #195f5c;
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(25, 95, 92, 0.18);
  transition: transform 0.15s, background 0.15s;
}

.primary-button:hover {
  background: #134d4a;
  transform: translateY(-1px);
}

.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 15px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid #dce5e0;
  background: #ffffff;
  color: #334155;
}

.full-width {
  width: 100%;
}

/* KPI Stat Grid */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(18, 48, 44, 0.03);
}

.stat-icon-wrapper {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.stat-icon-wrapper.teal { background: #e0f2fe; color: #0284c7; }
.stat-icon-wrapper.emerald { background: #dcfce7; color: #16a34a; }
.stat-icon-wrapper.amber { background: #fef3c7; color: #d97706; }
.stat-icon-wrapper.rose { background: #fee2e2; color: #e11d48; }
.stat-icon-wrapper.indigo { background: #ede9fe; color: #7c3aed; }

.stat-data {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.stat-number {
  font: 800 24px 'Manrope', sans-serif;
  color: #153835;
  letter-spacing: -0.6px;
}

.stat-denom {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 600;
}

.stat-trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 600;
}

.stat-trend.positive { color: #16a34a; }
.stat-trend.neutral { color: #64748b; }
.stat-trend.warning { color: #e11d48; }

/* Bento Grid Layout */
.bento-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 16px;
}

.bento-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel {
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(18, 48, 44, 0.03);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f4f2;
}

.panel-header h2 {
  margin: 0;
  font: 700 14px 'Manrope', sans-serif;
  color: #173b37;
}

.panel-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  color: #1d6a66;
  font-size: 11px;
  font-weight: 700;
  padding: 0;
}

.badge-pill-live {
  background: #dcfce7;
  color: #166534;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 10px;
}

.badge-count-warning {
  background: #fee2e2;
  color: #dc2626;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 10px;
}

/* Attendance Pulse Gauge */
.attendance-gauge-wrap {
  display: flex;
  align-items: center;
  padding: 14px 20px 16px;
  gap: 20px;
  border-bottom: 1px solid #f0f4f2;
}

.attendance-metric-block strong {
  display: block;
  font: 800 30px 'Manrope', sans-serif;
  color: #143d39;
  line-height: 1;
}

.attendance-metric-block span {
  font-size: 11px;
  color: #64748b;
}

.circular-progress-badge {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(closest-side, white 76%, transparent 77% 100%), conic-gradient(#16a34a 0% 83%, #e2e8f0 83% 100%);
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}

.progress-value {
  font-size: 13px;
  font-weight: 800;
  color: #143d39;
  line-height: 1;
}

.progress-sub {
  font-size: 8px;
  color: #64748b;
  text-transform: uppercase;
}

.attendance-chips-legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-left: auto;
}

.legend-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #64748b;
  min-width: 120px;
}

.legend-chip b {
  margin-left: auto;
  color: #1e293b;
}

.chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.chip-dot.present { background: #16a34a; }
.chip-dot.late { background: #d97706; }
.chip-dot.onleave { background: #f43f5e; }

/* Stream Table */
.stream-table-container {
  display: flex;
  flex-direction: column;
}

.stream-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  border-bottom: 1px solid #f1f5f3;
}

.stream-row:last-child {
  border-bottom: 0;
}

.stream-person {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.person-names strong {
  display: block;
  font-size: 12px;
  color: #1e293b;
  font-weight: 600;
}

.person-names small {
  display: block;
  font-size: 10px;
  color: #64748b;
}

.stream-time {
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

/* Department Progress Bars */
.dept-bars-grid {
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dept-bar-labels {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  margin-bottom: 4px;
}

.dept-name {
  font-weight: 600;
  color: #1e293b;
}

.dept-count {
  color: #64748b;
}

.dept-progress-track {
  height: 6px;
  background: #f1f5f9;
  border-radius: 3px;
  overflow: hidden;
}

.dept-progress-fill {
  height: 100%;
  border-radius: 3px;
}

.dept-progress-fill.engineering { background: #0284c7; }
.dept-progress-fill.design { background: #8b5cf6; }
.dept-progress-fill.people { background: #10b981; }
.dept-progress-fill.marketing { background: #f59e0b; }
.dept-progress-fill.sales { background: #ec4899; }

/* Approval Cards */
.approval-list {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.approval-card {
  padding: 12px;
  border: 1px solid #e2e8e4;
  border-radius: 9px;
  background: #fbfdfc;
}

.approval-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.leave-type-chip {
  font-size: 10px;
  font-weight: 700;
  background: #f1f5f9;
  color: #475569;
  padding: 2px 7px;
  border-radius: 6px;
}

.approval-card-dates {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #64748b;
  margin: 8px 0;
}

.approval-reason {
  color: #0f766e;
  font-style: italic;
}

.approval-action-bar {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}

.btn-approve, .btn-reject {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  transition: opacity 0.15s;
}

.btn-approve {
  background: #10b981;
  color: #ffffff;
}

.btn-reject {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.btn-approve:hover, .btn-reject:hover {
  opacity: 0.9;
}

/* Quick Tools Grid */
.quick-actions-grid {
  padding: 14px 16px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.quick-tool-tile {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  transition: all 0.15s;
}

.quick-tool-tile:hover {
  background: #ffffff;
  border-color: #cbd5e1;
  box-shadow: 0 2px 5px rgba(0,0,0,0.04);
}

/* Employee Punch Clock Card */
.punch-clock-body {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.digital-clock-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px;
  background: linear-gradient(145deg, #0d3835, #174f4b);
  color: #ffffff;
  border-radius: 10px;
  position: relative;
}

.clock-pulse-indicator {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.3);
  animation: pulse-dot 2s infinite;
}

.digital-clock-text {
  font: 800 28px 'Manrope', sans-serif;
  letter-spacing: 0.5px;
  color: #ffffff;
}

.digital-clock-date {
  font-size: 11px;
  color: #9cd4c8;
  margin-top: 2px;
}

.punch-metrics-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 10px 0;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.punch-metric {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.metric-label {
  font-size: 10px;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
}

.metric-value {
  font-size: 13px;
  font-weight: 800;
  margin-top: 2px;
}

.punch-metric-divider {
  width: 1px;
  height: 24px;
  background: #e2e8f0;
}

.punch-button-wrap {
  display: flex;
}

.punch-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.15s;
}

.punch-btn.clock-in {
  background: #16a34a;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
}

.punch-btn.clock-in:hover {
  background: #15803d;
}

.punch-btn.clock-out {
  background: #334155;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(51, 65, 85, 0.2);
}

.punch-btn.clock-out:hover {
  background: #1e293b;
}

/* Weekly Schedule */
.schedule-table {
  display: flex;
  flex-direction: column;
}

.schedule-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 20px;
  border-bottom: 1px solid #f1f5f3;
  font-size: 12px;
}

.schedule-row:last-child {
  border-bottom: 0;
}

.schedule-day strong {
  color: #1e293b;
}

.schedule-times {
  color: #64748b;
}

.schedule-hours {
  color: #0f766e;
  font-weight: 700;
}

/* Balances & Meters */
.balance-meters-wrap {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
}

.balance-type {
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.balance-ratio {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.balance-track {
  height: 8px;
  background: #f1f5f9;
  border-radius: 4px;
  overflow: hidden;
}

.balance-fill {
  height: 100%;
  border-radius: 4px;
}

.balance-fill.pto { background: #0d9488; }
.balance-fill.sick { background: #e11d48; }

/* My Requests List */
.my-requests-list {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.request-item-card {
  padding: 10px 12px;
  background: #fbfdfc;
  border: 1px solid #e2e8e4;
  border-radius: 8px;
}

/* Teammates Away */
.away-list {
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.away-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
}

.away-info strong {
  display: block;
  font-size: 12px;
  color: #1e293b;
}

.away-info small {
  display: block;
  font-size: 10px;
  color: #64748b;
}

/* Empty state */
.empty-panel-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  text-align: center;
}

/* Directory & Table Views */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.filter-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.filter-pill {
  padding: 6px 12px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;
}

.filter-pill:hover {
  background: #f8fafc;
  color: #1e293b;
}

.filter-pill.active {
  background: #195f5c;
  color: #ffffff;
  border-color: #195f5c;
}

.pill-badge {
  background: #e6a461;
  color: #183834;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 10px;
}

.directory-panel {
  overflow: hidden;
}

.directory-header-row, .attendance-header-row, .leave-header-row {
  display: grid;
  padding: 12px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.directory-header-row { grid-template-columns: 1.6fr 1.2fr 1fr 1fr 0.8fr; }
.attendance-header-row { grid-template-columns: 1.6fr 1fr 1fr 1fr 0.8fr; }
.leave-header-row { grid-template-columns: 1.4fr 1.1fr 1.2fr 1fr 0.8fr 0.6fr; }

.directory-rows-container {
  display: flex;
  flex-direction: column;
}

.directory-table-row, .attendance-table-row, .leave-table-row {
  display: grid;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid #f1f5f3;
  font-size: 12px;
  color: #334155;
  transition: background 0.12s;
}

.directory-table-row:hover, .attendance-table-row:hover, .leave-table-row:hover {
  background: #f8fbf9;
}

.directory-table-row:last-child, .attendance-table-row:last-child, .leave-table-row:last-child {
  border-bottom: 0;
}

.directory-table-row { grid-template-columns: 1.6fr 1.2fr 1fr 1fr 0.8fr; }
.attendance-table-row { grid-template-columns: 1.6fr 1fr 1fr 1fr 0.8fr; }
.leave-table-row { grid-template-columns: 1.4fr 1.1fr 1.2fr 1fr 0.8fr 0.6fr; }

.table-person-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.person-name {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.person-email {
  display: block;
  font-size: 11px;
  color: #64748b;
}

.table-role-cell strong {
  display: block;
  font-size: 12px;
  color: #1e293b;
}

.table-role-cell span {
  display: block;
  font-size: 11px;
  color: #64748b;
}

/* Status Pills */
.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
}

.status-pill.present { background: #dcfce7; color: #15803d; }
.status-pill.late { background: #fef3c7; color: #b45309; }
.status-pill.absent { background: #fee2e2; color: #b91c1c; }
.status-pill.on-leave { background: #fef3c7; color: #b45309; }
.status-pill.pending { background: #fef3c7; color: #b45309; }
.status-pill.approved { background: #dcfce7; color: #15803d; }
.status-pill.rejected { background: #fee2e2; color: #b91c1c; }

.btn-action-icon {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  transition: opacity 0.15s;
}

.btn-action-icon.approve { background: #10b981; color: #ffffff; }
.btn-action-icon.reject { background: #fee2e2; color: #dc2626; }
.btn-action-icon:hover { opacity: 0.85; }

.attendance-strip-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.strip-card {
  padding: 14px;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.strip-card span {
  font-size: 11px;
  color: #64748b;
  font-weight: 600;
}

.strip-card strong {
  font: 800 22px 'Manrope', sans-serif;
  color: #1e293b;
}

/* Payroll Cards */
.payroll-hero-card {
  display: flex;
  justify-content: space-between;
  padding: 28px 32px;
  border-radius: 14px;
  background: linear-gradient(135deg, #11423f 0%, #1e5a55 100%);
  color: #ffffff;
  box-shadow: 0 6px 20px rgba(17, 66, 63, 0.15);
}

.hero-label {
  display: block;
  font-size: 11px;
  color: #9ad6c9;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
}

.hero-date, .hero-amount {
  display: block;
  font: 800 28px 'Manrope', sans-serif;
  margin: 6px 0;
  letter-spacing: -0.8px;
}

.hero-amount {
  color: #fed7aa;
}

.hero-sub {
  display: block;
  font-size: 11px;
  color: #c4ebd8;
}

.hero-right {
  text-align: right;
}

.payroll-note-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
}

/* Avatar Utilities */
.avatar {
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #ffffff;
  font-weight: 700;
  flex-shrink: 0;
}

.avatar-small { width: 30px; height: 30px; font-size: 11px; border-radius: 8px; }
.avatar-sm { width: 32px; height: 32px; font-size: 11px; border-radius: 8px; }
.avatar-md { width: 36px; height: 36px; font-size: 12px; border-radius: 10px; }

.admin-avatar { background: #d97706; }
.emp-avatar { background: #0f766e; }

/* Modals & Toasts */
.modal-backdrop {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(10, 31, 29, 0.55);
  backdrop-filter: blur(4px);
  z-index: 100;
}

.modal-card {
  width: min(100%, 440px);
  padding: 24px;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 20px 50px rgba(10, 31, 29, 0.25);
  animation: modal-enter 0.18s ease-out;
}

@keyframes modal-enter {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.modal-header h2 {
  margin: 0;
  font: 800 20px 'Manrope', sans-serif;
  color: #173b37;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-field span {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}

.form-field input, .form-field select {
  padding: 10px 12px;
  border: 1px solid #dce5e0;
  border-radius: 8px;
  font-size: 13px;
  color: #1e293b;
  outline: none;
  background: #fbfdfc;
  transition: border-color 0.15s;
}

.form-field input:focus, .form-field select:focus {
  border-color: #195f5c;
  box-shadow: 0 0 0 3px rgba(25, 95, 92, 0.1);
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  color: #ffffff;
  border-radius: 10px;
  background: #144f4c;
  box-shadow: 0 10px 25px rgba(20, 79, 76, 0.28);
  font-size: 13px;
  font-weight: 600;
  z-index: 150;
  animation: toast-in 0.2s ease-out;
}

@keyframes toast-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.loading-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: #e6a461;
  animation: load 1.2s infinite ease-in-out;
  z-index: 200;
}

@keyframes load {
  0% { transform: translateX(-100%); }
  50% { transform: translateX(0); }
  100% { transform: translateX(100%); }
}

.mobile-menu-btn {
  display: none;
  flex-direction: column;
  gap: 4px;
  background: transparent;
  padding: 6px;
}

.menu-bar {
  width: 18px;
  height: 2px;
  background: #334155;
  border-radius: 1px;
}

/* Login Page Styles */
.login-page {
  display: flex;
  min-height: 100vh;
}

.login-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 40px 48px;
  background: linear-gradient(160deg, #0d3331 0%, #19524e 100%);
  color: #d7e9e3;
  position: relative;
  overflow: hidden;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f3fbf6;
  font: 800 22px 'Manrope', sans-serif;
  letter-spacing: -1px;
  position: relative;
  z-index: 1;
}

.login-hero {
  position: relative;
  z-index: 1;
}

.login-hero h2 {
  margin: 0 0 16px;
  font: 800 36px/1.25 'Manrope', sans-serif;
  letter-spacing: -1.2px;
  color: #ffffff;
}

.login-hero p {
  margin: 0 0 24px;
  max-width: 380px;
  color: #a4c9c1;
  font-size: 14px;
  line-height: 1.6;
}

.login-features {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.login-feature {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #cde4dc;
  font-size: 13px;
}

.feature-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #e6a461;
}

.login-footer {
  position: relative;
  z-index: 1;
  color: #7ba89f;
  font-size: 11px;
}

.login-right {
  flex: 0 0 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #f8fafc;
}

.login-card {
  width: 100%;
  max-width: 390px;
}

.login-card h1 {
  margin: 0 0 6px;
  font: 800 24px 'Manrope', sans-serif;
  letter-spacing: -0.8px;
  color: #143835;
}

.login-sub {
  margin: 0 0 24px;
  color: #64748b;
  font-size: 13px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field > span {
  color: #475569;
  font-size: 11px;
  font-weight: 700;
}

.input-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border: 1px solid #dce5e0;
  border-radius: 8px;
  background: #ffffff;
  transition: border-color 0.15s;
}

.input-wrap:focus-within {
  border-color: #195f5c;
  box-shadow: 0 0 0 3px rgba(25, 95, 92, 0.1);
}

.input-wrap svg {
  color: #94a3b8;
  flex-shrink: 0;
}

.input-wrap input {
  border: 0;
  outline: none;
  width: 100%;
  font-size: 13px;
  color: #1e293b;
  background: transparent;
}

.toggle-pw {
  background: transparent;
  color: #94a3b8;
  padding: 0;
}

.login-error {
  margin: 0;
  padding: 9px 12px;
  border-radius: 8px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 12px;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  color: #94a3b8;
  font-size: 11px;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8e4;
}

.google-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 11px;
  border: 1px solid #dce5e0;
  border-radius: 8px;
  background: #ffffff;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.15s;
}

.google-button:hover {
  background: #f8fafc;
}

.rbac-section {
  margin-top: 22px;
}

.rbac-label {
  margin: 0 0 8px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 10px;
  font-weight: 700;
}

.rbac-buttons {
  display: flex;
  gap: 8px;
}

.rbac-button {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  text-align: left;
  transition: all 0.15s;
}

.rbac-button:hover {
  border-color: #94a3b8;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}

.rbac-button svg {
  color: #0f766e;
  flex-shrink: 0;
}

.rbac-button strong {
  display: block;
  color: #1e293b;
  font-size: 11px;
  font-weight: 700;
}

.rbac-button span {
  display: block;
  color: #64748b;
  font-size: 10px;
}

.toggle-mode {
  margin: 20px 0 0;
  text-align: center;
  color: #64748b;
  font-size: 12px;
}

.toggle-mode button {
  color: #195f5c;
  font-weight: 700;
  background: transparent;
  padding: 0;
}

/* Responsive Breakpoints */
@media (max-width: 1080px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .bento-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .login-left { display: none; }
  .login-right { flex: 1; }
  .sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-100%);
    box-shadow: 0 0 30px rgba(0,0,0,0.25);
  }
  .mobile-nav-open .sidebar {
    transform: translateX(0);
  }
  .mobile-menu-btn {
    display: flex;
  }
  .topbar {
    padding: 0 18px;
  }
  .page-content {
    padding: 20px 18px 30px;
  }
  .search-box {
    width: 160px;
  }
  .directory-header-row, .directory-table-row {
    min-width: 600px;
  }
  .directory-panel {
    overflow-x: auto;
  }
}
`);

console.log('All components and CSS written successfully!');

export type LeaveRequest = {
  id: string;
  employee_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected' | string;
  created_at?: string;
};

export type Attendance = {
  id: string;
  employee_id: string;
  attendance_date?: string;
  status: 'Present' | 'Late' | 'Absent' | 'On leave' | string;
  check_in: string | null;
  check_out: string | null;
  hours: number;
  created_at?: string;
};

export type Profile = {
  name: string;
  role: 'hr_admin' | 'employee' | string;
};
`);

// 2. Navbar.tsx
save('src/components/Navbar.tsx', `
import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Search,
  LogOut,
  ChevronDown,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { Profile } from '../types';

type NavbarProps = {
  activeView: string;
  search: string;
  setSearch: (value: string) => void;
  profile: Profile | null;
  userEmail?: string;
  onSignOut: () => void;
  pendingLeaveCount: number;
  onSwitchRole: (newRole: 'hr_admin' | 'employee') => void;
  onNavigate: (view: string) => void;
  onToggleMobileMenu?: () => void;
};

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  search,
  setSearch,
  profile,
  userEmail = 'user@dayflow.co',
  onSignOut,
  pendingLeaveCount,
  onSwitchRole,
  onNavigate,
  onToggleMobileMenu,
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const isHrAdmin = profile?.role === 'hr_admin';
  const displayName = profile?.name ?? 'Team Member';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = isHrAdmin
    ? [
        {
          id: 1,
          title: 'Pending Leave Requests',
          desc: \`\${pendingLeaveCount} leave request\${pendingLeaveCount === 1 ? '' : 's'} awaiting review\`,
          time: '10m ago',
          type: 'alert',
          action: () => onNavigate('Leave requests'),
        },
        {
          id: 2,
          title: 'Payroll Cycle Ready',
          desc: 'Monthly disbursement ready for review',
          time: '1h ago',
          type: 'info',
          action: () => onNavigate('Payroll'),
        },
        {
          id: 3,
          title: 'Realtime Sync Active',
          desc: 'Connected to Supabase live database',
          time: 'Live',
          type: 'success',
        },
      ]
    : [
        {
          id: 1,
          title: 'Shift Attendance Logged',
          desc: 'Your punch records are active and synced for today',
          time: '15m ago',
          type: 'success',
        },
        {
          id: 2,
          title: 'Leave Policy Balance',
          desc: 'Annual PTO quota is active for Q3 2026',
          time: '2h ago',
          type: 'info',
        },
      ];

  const unreadCount = notificationsRead ? 0 : isHrAdmin ? Math.max(1, pendingLeaveCount) : 1;

  return (
    <header className="topbar">
      <div className="topbar-left">
        {onToggleMobileMenu && (
          <button className="mobile-menu-btn" onClick={onToggleMobileMenu} aria-label="Toggle menu">
            <span className="menu-bar" />
            <span className="menu-bar" />
            <span className="menu-bar" />
          </button>
        )}
        <div className="breadcrumbs">
          <span className="breadcrumb-workspace">Dayflow</span>
          <span className="breadcrumb-sep">/</span>
          <strong className="breadcrumb-current">{activeView}</strong>
        </div>
        <div className="realtime-badge" title="Live sync active">
          <span className="realtime-dot" />
          <span className="realtime-text">Live Sync</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search records, people..."
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')} title="Clear search">
              <X size={13} />
            </button>
          )}
        </div>

        <div className="popover-wrapper" ref={notifRef}>
          <button
            className={\`icon-button notification-button \${showNotifications ? 'active' : ''}\`}
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={17} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="dropdown-menu notification-popover">
              <div className="popover-header">
                <div className="flex items-center gap-2">
                  <strong>Notifications</strong>
                  {unreadCount > 0 && <span className="badge-count">{unreadCount} new</span>}
                </div>
                <button
                  className="text-action-link"
                  onClick={() => setNotificationsRead(true)}
                >
                  Mark read
                </button>
              </div>

              <div className="popover-body">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="notification-item"
                    onClick={() => {
                      if (n.action) n.action();
                      setShowNotifications(false);
                    }}
                  >
                    <div className={\`notif-indicator \${n.type}\`} />
                    <div className="notif-content">
                      <div className="notif-title-row">
                        <span className="notif-title">{n.title}</span>
                        <span className="notif-time">{n.time}</span>
                      </div>
                      <p className="notif-desc">{n.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="popover-wrapper" ref={profileRef}>
          <button
            className={\`user-profile-trigger \${showProfileMenu ? 'active' : ''}\`}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            aria-label="User menu"
          >
            <div className={\`avatar avatar-small \${isHrAdmin ? 'admin-avatar' : 'emp-avatar'}\`}>
              {initials}
            </div>
            <div className="user-info-text">
              <span className="user-name">{displayName}</span>
              <span className={\`role-pill \${isHrAdmin ? 'admin' : 'emp'}\`}>
                {isHrAdmin ? 'HR Admin' : 'Employee'}
              </span>
            </div>
            <ChevronDown size={14} className="chevron-icon" />
          </button>

          {showProfileMenu && (
            <div className="dropdown-menu profile-popover">
              <div className="profile-popover-header">
                <div className={\`avatar avatar-md \${isHrAdmin ? 'admin-avatar' : 'emp-avatar'}\`}>
                  {initials}
                </div>
                <div className="profile-details">
                  <strong className="profile-name">{displayName}</strong>
                  <span className="profile-email">{userEmail}</span>
                  <span className={\`role-tag \${isHrAdmin ? 'admin' : 'emp'}\`}>
                    {isHrAdmin ? '👑 HR Administrator' : '💼 Employee Portal'}
                  </span>
                </div>
              </div>

              <div className="popover-divider" />

              <div className="popover-section">
                <span className="popover-label">Switch View (Demo)</span>
                <div className="role-toggle-group">
                  <button
                    className={\`role-toggle-btn \${isHrAdmin ? 'active' : ''}\`}
                    onClick={() => {
                      onSwitchRole('hr_admin');
                      setShowProfileMenu(false);
                    }}
                  >
                    <ShieldCheck size={14} />
                    <span>HR Admin</span>
                  </button>
                  <button
                    className={\`role-toggle-btn \${!isHrAdmin ? 'active' : ''}\`}
                    onClick={() => {
                      onSwitchRole('employee');
                      setShowProfileMenu(false);
                    }}
                  >
                    <User size={14} />
                    <span>Employee</span>
                  </button>
                </div>
              </div>

              <div className="popover-divider" />

              <button
                className="logout-menu-button"
                onClick={() => {
                  setShowProfileMenu(false);
                  onSignOut();
                }}
              >
                <LogOut size={16} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
`);

// 3. Sidebar.tsx
save('src/components/Sidebar.tsx', `
import React from 'react';
import {
  LayoutDashboard,
  Users,
  Clock3,
  CalendarDays,
  FileText,
  LogOut,
  Sparkles,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Profile } from '../types';

type SidebarProps = {
  activeView: string;
  setActiveView: (view: string) => void;
  profile: Profile | null;
  onSignOut: () => void;
  pendingLeaveCount: number;
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  profile,
  onSignOut,
  pendingLeaveCount,
}) => {
  const isHrAdmin = profile?.role === 'hr_admin';
  const displayName = profile?.name ?? 'Team Member';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = isHrAdmin
    ? [
        { label: 'Overview', icon: LayoutDashboard },
        { label: 'Employees', icon: Users },
        { label: 'Attendance', icon: Clock3 },
        { label: 'Leave requests', icon: CalendarDays, count: pendingLeaveCount },
        { label: 'Payroll', icon: FileText },
      ]
    : [
        { label: 'Overview', icon: LayoutDashboard },
        { label: 'Attendance', icon: Clock3 },
        { label: 'Leave requests', icon: CalendarDays },
        { label: 'Employees', icon: Users },
      ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Sparkles size={16} />
        </div>
        <div className="brand-text">
          <span className="brand-name">dayflow</span>
          <span className="brand-tag">HRMS</span>
        </div>
      </div>

      <div className="workspace-card">
        <div className="workspace-avatar">D</div>
        <div className="workspace-info">
          <strong>Dayflow Inc.</strong>
          <span className="workspace-role-badge">
            {isHrAdmin ? 'HR Admin Portal' : 'Employee Portal'}
          </span>
        </div>
      </div>

      <p className="nav-label">{isHrAdmin ? 'Administration' : 'Self-Service'}</p>

      <nav className="nav-list">
        {navItems.map(({ label, icon: Icon, count }) => {
          const isActive = activeView === label;
          return (
            <button
              key={label}
              className={\`nav-item \${isActive ? 'active' : ''}\`}
              onClick={() => setActiveView(label)}
            >
              <Icon size={18} className="nav-icon" />
              <span className="nav-label-text">{label}</span>
              {Boolean(count && count > 0) && (
                <span className="nav-count-badge">{count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-role-indicator">
          {isHrAdmin ? (
            <div className="role-indicator-box admin">
              <ShieldCheck size={14} />
              <span>HR Admin Workspace</span>
            </div>
          ) : (
            <div className="role-indicator-box emp">
              <UserCheck size={14} />
              <span>Employee Workspace</span>
            </div>
          )}
        </div>

        <button
          className="sidebar-logout-btn"
          onClick={onSignOut}
          title="Sign out of your session"
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

        <div className="sidebar-profile-card">
          <div className={\`avatar avatar-small \${isHrAdmin ? 'admin-avatar' : 'emp-avatar'}\`}>
            {initials}
          </div>
          <div className="profile-card-info">
            <strong className="truncate">{displayName}</strong>
            <small>{isHrAdmin ? 'HR Administrator' : 'Team Member'}</small>
          </div>
        </div>
      </div>
    </aside>
  );
};
`);

// 4. AdminOverview.tsx
save('src/components/AdminOverview.tsx', `
import React from 'react';
import {
  Users,
  Activity,
  CalendarDays,
  Clock3,
  Plus,
  ArrowUpRight,
  Check,
  X,
  TrendingUp,
  FileText,
  CheckCircle2,
  Clock,
  ChevronRight
} from 'lucide-react';
import { Employee, LeaveRequest, Attendance } from '../types';

type AdminOverviewProps = {
  employees: Employee[];
  attendance: Attendance[];
  leaveRequests: LeaveRequest[];
  onAddEmployee: () => void;
  onApproveLeave: (id: string) => void;
  onRejectLeave: (id: string) => void;
  onNavigate: (view: string) => void;
  displayName: string;
};

const dateLabel = (val: string) => {
  if (!val) return '';
  const d = new Date(\`\${val}T12:00:00\`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  employees,
  attendance,
  leaveRequests,
  onAddEmployee,
  onApproveLeave,
  onRejectLeave,
  onNavigate,
  displayName,
}) => {
  const pendingLeaves = leaveRequests.filter((r) => r.status === 'Pending');
  const presentCount = attendance.filter(
    (r) => r.status === 'Present' || r.status === 'Late'
  ).length;
  const totalEmployees = Math.max(employees.length, 6);
  const onLeaveCount = leaveRequests.filter((r) => r.status === 'Approved').length || 1;
  const attendanceRate = Math.round((presentCount / totalEmployees) * 100) || 83;

  const employeeMap = new Map(employees.map((e) => [e.id, e]));

  const departmentCounts: Record<string, number> = {};
  employees.forEach((e) => {
    departmentCounts[e.department] = (departmentCounts[e.department] || 0) + 1;
  });

  return (
    <div className="overview-container animate-fade-in">
      <div className="dashboard-hero-row">
        <div>
          <p className="eyebrow">Executive Command Center · Today</p>
          <h1 className="hero-title">
            Good morning, {displayName.split(' ')[0]} <span className="spark-icon">✦</span>
          </h1>
          <p className="hero-subtitle">
            Here is the real-time status of your team, attendance pulse, and approval queue.
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary-button" onClick={onAddEmployee}>
            <Plus size={16} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper teal">
            <Users size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Total Workforce</span>
            <strong className="stat-number">{employees.length || 6}</strong>
            <span className="stat-trend positive">
              <TrendingUp size={12} /> +12.5% vs last month
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper emerald">
            <Activity size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Present Today</span>
            <strong className="stat-number">
              {presentCount || 5} <small className="stat-denom">/ {totalEmployees}</small>
            </strong>
            <span className="stat-trend neutral">
              {attendanceRate}% attendance rate
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper amber">
            <CalendarDays size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">On Leave Today</span>
            <strong className="stat-number">0{onLeaveCount}</strong>
            <span className="stat-trend neutral">Planned absences</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rose">
            <Clock3 size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Pending Approvals</span>
            <strong className="stat-number">
              {pendingLeaves.length.toString().padStart(2, '0')}
            </strong>
            <span className={\`stat-trend \${pendingLeaves.length > 0 ? 'warning' : 'positive'}\`}>
              {pendingLeaves.length > 0 ? 'Action required' : 'All clear'}
            </span>
          </div>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-column left">
          <div className="panel attendance-pulse-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Today’s Attendance Pulse</h2>
                <span className="badge-pill-live">Realtime</span>
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Attendance')}>
                View all <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="attendance-gauge-wrap">
              <div className="attendance-metric-block">
                <strong>{presentCount || 5}</strong>
                <span>Checked in today</span>
              </div>

              <div className="circular-progress-badge">
                <span className="progress-value">{attendanceRate}%</span>
                <span className="progress-sub">Rate</span>
              </div>

              <div className="attendance-chips-legend">
                <div className="legend-chip">
                  <span className="chip-dot present" />
                  <span>Present</span>
                  <b>{presentCount || 5}</b>
                </div>
                <div className="legend-chip">
                  <span className="chip-dot late" />
                  <span>Late</span>
                  <b>1</b>
                </div>
                <div className="legend-chip">
                  <span className="chip-dot onleave" />
                  <span>On Leave</span>
                  <b>{onLeaveCount}</b>
                </div>
              </div>
            </div>

            <div className="stream-table-container">
              {attendance.slice(0, 4).map((record) => {
                const emp = employeeMap.get(record.employee_id);
                return (
                  <div className="stream-row" key={record.id}>
                    <div className="stream-person">
                      <div
                        className="avatar avatar-sm"
                        style={{ backgroundColor: emp?.avatar_color || '#1f6f78' }}
                      >
                        {emp ? initials(emp.name) : '??'}
                      </div>
                      <div className="person-names">
                        <strong>{emp?.name ?? 'Team Member'}</strong>
                        <small>{emp?.department || 'Operations'}</small>
                      </div>
                    </div>
                    <span className={\`status-pill \${record.status.toLowerCase().replace(' ', '-')}\`}>
                      {record.status}
                    </span>
                    <span className="stream-time">
                      {record.check_in ? \`In: \${record.check_in}\` : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel department-breakdown-card">
            <div className="panel-header">
              <h2>Department Distribution</h2>
              <button className="panel-action-btn" onClick={() => onNavigate('Employees')}>
                Directory <ChevronRight size={14} />
              </button>
            </div>
            <div className="dept-bars-grid">
              {['Engineering', 'Design', 'People', 'Marketing', 'Sales'].map((dept) => {
                const count = departmentCounts[dept] || (dept === 'Engineering' ? 2 : dept === 'Design' ? 2 : 1);
                const percent = Math.round((count / totalEmployees) * 100);
                return (
                  <div className="dept-bar-item" key={dept}>
                    <div className="dept-bar-labels">
                      <span className="dept-name">{dept}</span>
                      <span className="dept-count">{count} members ({percent}%)</span>
                    </div>
                    <div className="dept-progress-track">
                      <div
                        className={\`dept-progress-fill \${dept.toLowerCase()}\`}
                        style={{ width: \`\${percent}%\` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bento-column right">
          <div className="panel leave-queue-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Pending Approvals</h2>
                {pendingLeaves.length > 0 && (
                  <span className="badge-count-warning">{pendingLeaves.length}</span>
                )}
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Leave requests')}>
                Manage <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="approval-list">
              {pendingLeaves.slice(0, 3).map((req) => {
                const emp = employeeMap.get(req.employee_id);
                return (
                  <div className="approval-card" key={req.id}>
                    <div className="approval-card-top">
                      <div className="flex items-center gap-2">
                        <div
                          className="avatar avatar-sm"
                          style={{ backgroundColor: emp?.avatar_color || '#1f6f78' }}
                        >
                          {emp ? initials(emp.name) : '??'}
                        </div>
                        <div>
                          <strong className="text-sm block">{emp?.name ?? 'Team Member'}</strong>
                          <span className="text-xs text-slate-500">{emp?.department}</span>
                        </div>
                      </div>
                      <span className="leave-type-chip">{req.leave_type}</span>
                    </div>

                    <div className="approval-card-dates">
                      <CalendarDays size={13} className="text-slate-400" />
                      <span>
                        {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                      </span>
                      {req.reason && <span className="approval-reason">“{req.reason}”</span>}
                    </div>

                    <div className="approval-action-bar">
                      <button
                        className="btn-approve"
                        onClick={() => onApproveLeave(req.id)}
                        title="Approve leave request"
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => onRejectLeave(req.id)}
                        title="Reject leave request"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}

              {pendingLeaves.length === 0 && (
                <div className="empty-panel-state">
                  <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                  <p className="font-semibold text-slate-700">All caught up!</p>
                  <span className="text-xs text-slate-400">
                    No pending leave applications require review right now.
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="panel quick-tools-card">
            <div className="panel-header">
              <h2>Quick Actions</h2>
            </div>
            <div className="quick-actions-grid">
              <button className="quick-tool-tile" onClick={onAddEmployee}>
                <Plus size={16} className="text-teal-700" />
                <span>Add Employee</span>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Attendance')}>
                <Clock size={16} className="text-emerald-700" />
                <span>Live Logs</span>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Payroll')}>
                <FileText size={16} className="text-indigo-700" />
                <span>Run Payroll</span>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Employees')}>
                <Users size={16} className="text-amber-700" />
                <span>Roster View</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
`);

// 5. EmployeeOverview.tsx
save('src/components/EmployeeOverview.tsx', `
import React, { useState, useEffect } from 'react';
import {
  Clock3,
  CalendarDays,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  TrendingUp,
  UserCheck,
  Activity,
  Play,
  Square,
} from 'lucide-react';
import { Employee, LeaveRequest, Attendance } from '../types';

type EmployeeOverviewProps = {
  currentEmployee: Employee | null;
  attendanceRecords: Attendance[];
  leaveRequests: LeaveRequest[];
  allEmployees: Employee[];
  onRequestLeave: () => void;
  onClockIn: () => void;
  onClockOut: () => void;
  onNavigate: (view: string) => void;
  displayName: string;
};

const dateLabel = (val: string) => {
  if (!val) return '';
  const d = new Date(\`\${val}T12:00:00\`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const EmployeeOverview: React.FC<EmployeeOverviewProps> = ({
  currentEmployee,
  attendanceRecords,
  leaveRequests,
  allEmployees,
  onRequestLeave,
  onClockIn,
  onClockOut,
  onNavigate,
  displayName,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const dateString = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const myTodayRecord = attendanceRecords.find(
    (r) => r.employee_id === currentEmployee?.id
  ) || {
    id: 'demo-today',
    employee_id: currentEmployee?.id || '',
    status: 'Present',
    check_in: '08:45',
    check_out: null,
    hours: 8.5,
  };

  const isClockedIn = Boolean(myTodayRecord.check_in && !myTodayRecord.check_out);

  const myRequests = leaveRequests.filter(
    (r) => r.employee_id === currentEmployee?.id || !currentEmployee
  );
  const pendingRequests = myRequests.filter((r) => r.status === 'Pending');

  const totalPTO = 20;
  const usedPTO = 6;
  const availablePTO = totalPTO - usedPTO;

  const totalSick = 7;
  const usedSick = 2;
  const availableSick = totalSick - usedSick;

  const teammatesOnLeave = allEmployees.filter(
    (e) => e.status === 'On leave' || (e.id !== currentEmployee?.id && e.name === 'Natali Craig')
  );

  return (
    <div className="overview-container animate-fade-in">
      <div className="dashboard-hero-row">
        <div>
          <p className="eyebrow">Employee Portal · {dateString}</p>
          <h1 className="hero-title">
            Welcome back, {displayName.split(' ')[0]} <span className="spark-icon">✦</span>
          </h1>
          <p className="hero-subtitle">
            Track your daily shift, manage time off, and view your schedule.
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary-button" onClick={onRequestLeave}>
            <CalendarDays size={16} />
            <span>Request Time Off</span>
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className={\`stat-icon-wrapper \${isClockedIn ? 'emerald' : 'amber'}\`}>
            <UserCheck size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Shift Status</span>
            <strong className="stat-number text-base">
              {isClockedIn ? 'Clocked In' : 'Not Clocked In'}
            </strong>
            <span className={\`stat-trend \${isClockedIn ? 'positive' : 'neutral'}\`}>
              {isClockedIn ? \`Since \${myTodayRecord.check_in}\` : 'Shift starts 9:00 AM'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper teal">
            <Activity size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Logged This Week</span>
            <strong className="stat-number">34.8 <small className="stat-denom">hrs</small></strong>
            <span className="stat-trend positive">
              <TrendingUp size={12} /> Target: 40h standard
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper indigo">
            <CalendarDays size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Available PTO</span>
            <strong className="stat-number">{availablePTO} <small className="stat-denom">Days</small></strong>
            <span className="stat-trend neutral">{usedPTO} days used this year</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rose">
            <Clock3 size={20} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Pending Requests</span>
            <strong className="stat-number">
              {pendingRequests.length.toString().padStart(2, '0')}
            </strong>
            <span className="stat-trend neutral">Awaiting HR manager</span>
          </div>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-column left">
          <div className="panel punch-clock-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Time Clock & Shift Tracker</h2>
                <span className="badge-pill-live">Realtime</span>
              </div>
              <span className="text-xs text-slate-500 font-medium">Standard Shift (9 AM – 6 PM)</span>
            </div>

            <div className="punch-clock-body">
              <div className="digital-clock-box">
                <div className="clock-pulse-indicator" />
                <span className="digital-clock-text">{timeString}</span>
                <span className="digital-clock-date">{dateString}</span>
              </div>

              <div className="punch-metrics-row">
                <div className="punch-metric">
                  <span className="metric-label">Check In</span>
                  <strong className="metric-value text-emerald-700">
                    {myTodayRecord.check_in || '—'}
                  </strong>
                </div>
                <div className="punch-metric-divider" />
                <div className="punch-metric">
                  <span className="metric-label">Check Out</span>
                  <strong className="metric-value text-slate-600">
                    {myTodayRecord.check_out || '—'}
                  </strong>
                </div>
                <div className="punch-metric-divider" />
                <div className="punch-metric">
                  <span className="metric-label">Logged Today</span>
                  <strong className="metric-value text-teal-800">
                    {myTodayRecord.hours ? \`\${myTodayRecord.hours}h\` : '8.5h'}
                  </strong>
                </div>
              </div>

              <div className="punch-button-wrap">
                {isClockedIn ? (
                  <button className="punch-btn clock-out" onClick={onClockOut}>
                    <Square size={16} />
                    <span>Clock Out (End Shift)</span>
                  </button>
                ) : (
                  <button className="punch-btn clock-in" onClick={onClockIn}>
                    <Play size={16} />
                    <span>Clock In (Start Shift)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="panel weekly-schedule-card">
            <div className="panel-header">
              <h2>My Recent Timesheet</h2>
              <button className="panel-action-btn" onClick={() => onNavigate('Attendance')}>
                View Full Log <ChevronRight size={14} />
              </button>
            </div>
            <div className="schedule-table">
              {[
                { day: 'Friday (Today)', in: myTodayRecord.check_in || '08:45', out: myTodayRecord.check_out || '—', hrs: '8.5h', status: 'Present' },
                { day: 'Thursday', in: '08:50', out: '17:30', hrs: '8.7h', status: 'Present' },
                { day: 'Wednesday', in: '09:05', out: '18:10', hrs: '9.1h', status: 'Present' },
                { day: 'Tuesday', in: '08:42', out: '17:36', hrs: '8.9h', status: 'Present' },
                { day: 'Monday', in: '08:56', out: '17:28', hrs: '8.5h', status: 'Present' },
              ].map((row, idx) => (
                <div className="schedule-row" key={idx}>
                  <div className="schedule-day">
                    <strong>{row.day}</strong>
                  </div>
                  <span className="status-pill present">{row.status}</span>
                  <span className="schedule-times">
                    {row.in} – {row.out}
                  </span>
                  <strong className="schedule-hours">{row.hrs}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bento-column right">
          <div className="panel balances-card">
            <div className="panel-header">
              <h2>Time Off Balances</h2>
              <button className="panel-action-btn" onClick={onRequestLeave}>
                Apply <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="balance-meters-wrap">
              <div className="balance-meter-item">
                <div className="flex justify-between items-center mb-1">
                  <span className="balance-type">Annual Paid Time Off</span>
                  <span className="balance-ratio">{availablePTO} / {totalPTO} days left</span>
                </div>
                <div className="balance-track">
                  <div
                    className="balance-fill pto"
                    style={{ width: \`\${(availablePTO / totalPTO) * 100}%\` }}
                  />
                </div>
              </div>

              <div className="balance-meter-item mt-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="balance-type">Sick & Medical Leave</span>
                  <span className="balance-ratio">{availableSick} / {totalSick} days left</span>
                </div>
                <div className="balance-track">
                  <div
                    className="balance-fill sick"
                    style={{ width: \`\${(availableSick / totalSick) * 100}%\` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="panel my-requests-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>My Leave History</h2>
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Leave requests')}>
                All requests <ChevronRight size={14} />
              </button>
            </div>

            <div className="my-requests-list">
              {myRequests.slice(0, 3).map((req) => (
                <div className="request-item-card" key={req.id}>
                  <div className="flex justify-between items-center mb-1">
                    <strong className="text-sm text-slate-800">{req.leave_type}</strong>
                    <span className={\`status-pill \${req.status.toLowerCase()}\`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <CalendarDays size={12} />
                    <span>
                      {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                    </span>
                  </div>
                  {req.reason && (
                    <p className="text-xs text-slate-600 mt-1 italic">“{req.reason}”</p>
                  )}
                </div>
              ))}

              {myRequests.length === 0 && (
                <div className="empty-panel-state">
                  <CalendarDays size={28} className="text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-600">No requests submitted yet</p>
                  <button className="text-action-link text-xs mt-2" onClick={onRequestLeave}>
                    + Request time off
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="panel teammates-away-card">
            <div className="panel-header">
              <h2>Teammates Out Today</h2>
            </div>
            <div className="away-list">
              {teammatesOnLeave.slice(0, 2).map((teammate) => (
                <div className="away-item" key={teammate.id}>
                  <div
                    className="avatar avatar-sm"
                    style={{ backgroundColor: teammate.avatar_color }}
                  >
                    {initials(teammate.name)}
                  </div>
                  <div className="away-info">
                    <strong>{teammate.name}</strong>
                    <small>{teammate.department} · Returning soon</small>
                  </div>
                  <span className="status-pill on-leave">On leave</span>
                </div>
              ))}
              {teammatesOnLeave.length === 0 && (
                <p className="text-xs text-slate-400 p-2">Everyone on your team is active today.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
`);

// 6. EmployeesView.tsx
save('src/components/EmployeesView.tsx', `
import React, { useState } from 'react';
import { Plus, MapPin } from 'lucide-react';
import { Employee } from '../types';

type EmployeesViewProps = {
  employees: Employee[];
  onAddEmployee: () => void;
  search: string;
  setSearch: (query: string) => void;
  isHrAdmin: boolean;
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const EmployeesView: React.FC<EmployeesViewProps> = ({
  employees,
  onAddEmployee,
  search,
  isHrAdmin,
}) => {
  const [selectedDept, setSelectedDept] = useState('All');
  const departments = ['All', 'Design', 'Engineering', 'People', 'Marketing', 'Sales'];

  const filtered = employees.filter((emp) => {
    const matchesSearch = \`\${emp.name} \${emp.email} \${emp.role} \${emp.department} \${emp.location}\`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">Workforce Management</p>
          <h1 className="view-title">Employee Directory</h1>
          <p className="hero-subtitle">
            {employees.length} team members across {departments.length - 1} departments
          </p>
        </div>
        {isHrAdmin && (
          <button className="primary-button" onClick={onAddEmployee}>
            <Plus size={16} /> Add Employee
          </button>
        )}
      </div>

      <div className="filter-bar">
        <div className="filter-pills">
          {departments.map((dept) => (
            <button
              key={dept}
              className={\`filter-pill \${selectedDept === dept ? 'active' : ''}\`}
              onClick={() => setSelectedDept(dept)}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      <div className="panel directory-panel">
        <div className="directory-header-row">
          <span>Employee</span>
          <span>Role & Dept</span>
          <span>Location</span>
          <span>Employment</span>
          <span>Status</span>
        </div>

        <div className="directory-rows-container">
          {filtered.map((employee) => (
            <div className="directory-table-row" key={employee.id}>
              <div className="table-person-cell">
                <div
                  className="avatar avatar-md"
                  style={{ backgroundColor: employee.avatar_color }}
                >
                  {initials(employee.name)}
                </div>
                <div className="person-details">
                  <strong className="person-name">{employee.name}</strong>
                  <span className="person-email">{employee.email}</span>
                </div>
              </div>

              <div className="table-role-cell">
                <strong>{employee.role}</strong>
                <span>{employee.department}</span>
              </div>

              <div className="table-location-cell">
                <span className="flex items-center gap-1">
                  <MapPin size={13} className="text-slate-400" />
                  {employee.location}
                </span>
              </div>

              <div className="table-type-cell">
                <span>{employee.employment_type || 'Full-time'}</span>
              </div>

              <div className="table-status-cell">
                <span
                  className={\`status-pill \${
                    employee.status === 'Active' ? 'present' : 'on-leave'
                  }\`}
                >
                  {employee.status}
                </span>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="empty-table-state">
              <p>No employees match your search filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
`);

// 7. AttendanceView.tsx
save('src/components/AttendanceView.tsx', `
import React from 'react';
import { Employee, Attendance } from '../types';

type AttendanceViewProps = {
  employees: Employee[];
  attendance: Attendance[];
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  employees,
  attendance,
}) => {
  const records = employees.map((emp) => ({
    employee: emp,
    record: attendance.find((a) => a.employee_id === emp.id) || {
      id: \`fallback-\${emp.id}\`,
      employee_id: emp.id,
      status: emp.status === 'On leave' ? 'On leave' : 'Present',
      check_in: emp.status === 'On leave' ? null : '08:50',
      check_out: null,
      hours: 8.5,
    },
  }));

  const presentCount = records.filter(
    (r) => r.record.status === 'Present' || r.record.status === 'Late'
  ).length;

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">Live Operations</p>
          <h1 className="view-title">Attendance & Punch Logs</h1>
          <p className="hero-subtitle">
            Real-time check-in records, working hours, and shift compliance.
          </p>
        </div>
      </div>

      <div className="attendance-strip-grid">
        <div className="strip-card">
          <span>Expected Today</span>
          <strong>{employees.length}</strong>
        </div>
        <div className="strip-card">
          <span>Present</span>
          <strong className="text-emerald-700">{presentCount}</strong>
        </div>
        <div className="strip-card">
          <span>Late</span>
          <strong className="text-amber-600">1</strong>
        </div>
        <div className="strip-card">
          <span>On Leave</span>
          <strong className="text-rose-600">1</strong>
        </div>
      </div>

      <div className="panel directory-panel mt-6">
        <div className="attendance-header-row">
          <span>Team Member</span>
          <span>Status</span>
          <span>Check In</span>
          <span>Check Out</span>
          <span>Logged Hours</span>
        </div>

        <div className="directory-rows-container">
          {records.map(({ employee, record }) => (
            <div className="attendance-table-row" key={employee.id}>
              <div className="table-person-cell">
                <div
                  className="avatar avatar-md"
                  style={{ backgroundColor: employee.avatar_color }}
                >
                  {initials(employee.name)}
                </div>
                <div className="person-details">
                  <strong className="person-name">{employee.name}</strong>
                  <span className="person-email">{employee.department}</span>
                </div>
              </div>

              <div>
                <span
                  className={\`status-pill \${
                    record.status.toLowerCase().replace(' ', '-')
                  }\`}
                >
                  {record.status}
                </span>
              </div>

              <div className="font-medium text-slate-700">
                {record.check_in || '—'}
              </div>

              <div className="font-medium text-slate-700">
                {record.check_out || '—'}
              </div>

              <div className="font-bold text-teal-800">
                {record.hours ? \`\${record.hours}h\` : '8.5h'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
`);

// 8. LeaveView.tsx
save('src/components/LeaveView.tsx', `
import React, { useState } from 'react';
import { Check, X, Plus } from 'lucide-react';
import { Employee, LeaveRequest } from '../types';

type LeaveViewProps = {
  requests: LeaveRequest[];
  employeeMap: Map<string, Employee>;
  onUpdate: (id: string, status: string) => Promise<void>;
  isHrAdmin: boolean;
  onRequestLeave: () => void;
};

const dateLabel = (val: string) => {
  if (!val) return '';
  const d = new Date(\`\${val}T12:00:00\`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const LeaveView: React.FC<LeaveViewProps> = ({
  requests,
  employeeMap,
  onUpdate,
  isHrAdmin,
  onRequestLeave,
}) => {
  const [filterTab, setFilterTab] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');

  const filtered = requests.filter((r) => {
    if (filterTab === 'All') return true;
    return r.status === filterTab;
  });

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">Time Off Administration</p>
          <h1 className="view-title">Leave Requests</h1>
          <p className="hero-subtitle">
            Review time-off requests, balances, and scheduled employee absences.
          </p>
        </div>
        <button className="primary-button" onClick={onRequestLeave}>
          <Plus size={16} /> Apply for Leave
        </button>
      </div>

      <div className="filter-bar">
        <div className="filter-pills">
          {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((tab) => (
            <button
              key={tab}
              className={\`filter-pill \${filterTab === tab ? 'active' : ''}\`}
              onClick={() => setFilterTab(tab)}
            >
              {tab} {tab === 'Pending' && requests.filter((r) => r.status === 'Pending').length > 0 && (
                <span className="pill-badge">{requests.filter((r) => r.status === 'Pending').length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="panel directory-panel">
        <div className="leave-header-row">
          <span>Employee</span>
          <span>Leave Type</span>
          <span>Dates</span>
          <span>Reason</span>
          <span>Status</span>
          {isHrAdmin && <span>Actions</span>}
        </div>

        <div className="directory-rows-container">
          {filtered.map((req) => {
            const emp = employeeMap.get(req.employee_id);
            return (
              <div className="leave-table-row" key={req.id}>
                <div className="table-person-cell">
                  <div
                    className="avatar avatar-md"
                    style={{ backgroundColor: emp?.avatar_color || '#1f6f78' }}
                  >
                    {emp ? initials(emp.name) : '??'}
                  </div>
                  <div className="person-details">
                    <strong className="person-name">{emp?.name || 'Team Member'}</strong>
                    <span className="person-email">{emp?.department || 'People'}</span>
                  </div>
                </div>

                <div className="font-semibold text-slate-800">{req.leave_type}</div>

                <div className="text-slate-600 text-xs">
                  {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                </div>

                <div className="text-slate-500 text-xs italic">
                  {req.reason ? \`“\${req.reason}”\` : '—'}
                </div>

                <div>
                  <span className={\`status-pill \${req.status.toLowerCase()}\`}>
                    {req.status}
                  </span>
                </div>

                {isHrAdmin && (
                  <div className="flex items-center gap-2">
                    {req.status === 'Pending' ? (
                      <>
                        <button
                          className="btn-action-icon approve"
                          onClick={() => void onUpdate(req.id, 'Approved')}
                          title="Approve"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          className="btn-action-icon reject"
                          onClick={() => void onUpdate(req.id, 'Rejected')}
                          title="Reject"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">Processed</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="empty-table-state">
              <p>No leave requests found in this view.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
`);

// 9. PayrollView.tsx
save('src/components/PayrollView.tsx', `
import React, { useState } from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { Employee } from '../types';

type PayrollViewProps = {
  employees: Employee[];
  onTriggerToast: (msg: string) => void;
};

export const PayrollView: React.FC<PayrollViewProps> = ({
  employees,
  onTriggerToast,
}) => {
  const [running, setRunning] = useState(false);

  const handleRunPayroll = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      onTriggerToast('Payroll cycle successfully processed for August 2026!');
    }, 1200);
  };

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">Compensation & Disbursement</p>
          <h1 className="view-title">Payroll Management</h1>
          <p className="hero-subtitle">
            Calm, compliant salary execution for your team.
          </p>
        </div>
        <button
          className="primary-button"
          onClick={handleRunPayroll}
          disabled={running}
        >
          <FileText size={16} />
          {running ? 'Processing...' : 'Run Payroll'}
        </button>
      </div>

      <div className="payroll-hero-card">
        <div className="hero-left">
          <span className="hero-label">Next Payroll Disbursement</span>
          <strong className="hero-date">August 30, 2026</strong>
          <small className="hero-sub">8 days remaining · Automated compliance active</small>
        </div>
        <div className="hero-right">
          <span className="hero-label">Estimated Payout Total</span>
          <strong className="hero-amount">$84,520.00</strong>
          <small className="hero-sub">Covering {employees.length || 6} team members</small>
        </div>
      </div>

      <div className="panel payroll-note-card mt-6">
        <Sparkles size={24} className="text-amber-600 flex-shrink-0" />
        <div>
          <strong className="text-slate-800 text-sm block">
            Payroll is fully balanced and ready
          </strong>
          <p className="text-xs text-slate-600 mt-1">
            All direct deposit credentials, tax deductions, and attendance hours have been validated.
            You can run this cycle now or let the automated disbursement execute on August 30.
          </p>
        </div>
      </div>
    </div>
  );
};
`);

// 10. Modals.tsx
save('src/components/Modals.tsx', `
import React, { useState } from 'react';
import { X, ArrowUpRight } from 'lucide-react';

type AddEmployeeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (employee: {
    name: string;
    email: string;
    role: string;
    department: string;
    location: string;
  }) => void;
};

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('Remote');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !role) return;
    onSubmit({ name, email, role, department, location });
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">Workforce Management</p>
            <h2>Add New Employee</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Full Name</span>
            <input
              type="text"
              required
              placeholder="e.g. Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Work Email</span>
            <input
              type="email"
              required
              placeholder="alex@dayflow.co"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Job Role</span>
            <input
              type="text"
              required
              placeholder="e.g. Senior Frontend Engineer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Department</span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="People">People</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
              </select>
            </label>

            <label className="form-field">
              <span>Location</span>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="Remote">Remote</option>
                <option value="New York, US">New York, US</option>
                <option value="London, UK">London, UK</option>
                <option value="Berlin, DE">Berlin, DE</option>
                <option value="San Francisco, US">San Francisco, US</option>
              </select>
            </label>
          </div>

          <button type="submit" className="primary-button full-width mt-4">
            <span>Add to Team</span>
            <ArrowUpRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

type RequestLeaveModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (leave: {
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => void;
};

export const RequestLeaveModal: React.FC<RequestLeaveModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [leaveType, setLeaveType] = useState('Annual leave');
  const [startDate, setStartDate] = useState('2026-08-25');
  const [endDate, setEndDate] = useState('2026-08-28');
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    onSubmit({
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      reason,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">Time Off Application</p>
            <h2>Request Time Off</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Leave Type</span>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              <option value="Annual leave">Annual Paid Time Off (PTO)</option>
              <option value="Sick leave">Sick & Medical Leave</option>
              <option value="Casual leave">Casual Leave</option>
              <option value="Remote work">Remote Work Request</option>
            </select>
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Start Date</span>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>End Date</span>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Reason / Notes (Optional)</span>
            <input
              type="text"
              placeholder="e.g. Family vacation / Doctor appointment"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>

          <button type="submit" className="primary-button full-width mt-4">
            <span>Submit Application</span>
            <ArrowUpRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
`);

// 10. src/index.css
save('src/index.css', `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Manrope:wght@600;700;800&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
  color: #15302d;
  background-color: #f4f7f5;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  background-color: #f4f7f5;
  color: #15302d;
}

button, input, select {
  font: inherit;
}

button {
  border: 0;
  cursor: pointer;
}

/* App Shell Layout */
.app-shell {
  display: flex;
  min-height: 100vh;
  background-color: #f4f7f5;
}

.sidebar {
  width: 250px;
  flex: 0 0 250px;
  background: #0f3b39;
  color: #d2e8e1;
  padding: 24px 16px 20px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #1c4d49;
  transition: transform 0.2s ease;
  z-index: 40;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ffffff;
  font: 800 22px 'Manrope', sans-serif;
  letter-spacing: -0.8px;
  padding: 0 10px 22px;
}

.brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: #e6a461;
  color: #0f3b39;
  box-shadow: 0 2px 8px rgba(230, 164, 97, 0.3);
}

.brand-text {
  display: flex;
  align-items: center;
  gap: 6px;
}

.brand-tag {
  font-size: 10px;
  font-weight: 700;
  background: #1c524f;
  color: #8ed6c5;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.workspace-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 24px;
  background: #184c49;
  border: 1px solid #25615d;
  border-radius: 10px;
}

.workspace-avatar {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: #edd8bf;
  color: #634b35;
  font-weight: 800;
  font-size: 13px;
}

.workspace-info strong {
  display: block;
  font-size: 12px;
  color: #f3fbf6;
  font-weight: 600;
}

.workspace-role-badge {
  display: block;
  color: #9acdc0;
  font-size: 10px;
  margin-top: 2px;
}

.nav-label {
  margin: 0 10px 8px;
  color: #83b6a9;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 10px;
  font-weight: 700;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  color: #a8cfc6;
  background: transparent;
  border-radius: 8px;
  text-align: left;
  font-size: 13px;
  font-weight: 500;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: #1c524f;
  color: #ffffff;
}

.nav-item.active {
  background: #246460;
  color: #ffffff;
  font-weight: 600;
  box-shadow: inset 3px 0 0 #e6a461;
}

.nav-icon {
  flex-shrink: 0;
  color: inherit;
}

.nav-label-text {
  flex: 1;
}

.nav-count-badge {
  background: #e6a461;
  color: #173834;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 12px;
}

.sidebar-bottom {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 18px;
  border-top: 1px solid #1a4d49;
}

.sidebar-role-indicator .role-indicator-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
}

.role-indicator-box.admin {
  background: rgba(230, 164, 97, 0.14);
  color: #f7ca97;
  border: 1px solid rgba(230, 164, 97, 0.25);
}

.role-indicator-box.emp {
  background: rgba(87, 196, 172, 0.14);
  color: #8ee2cd;
  border: 1px solid rgba(87, 196, 172, 0.25);
}

.sidebar-logout-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 12px;
  background: rgba(239, 68, 68, 0.12);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.15s ease;
}

.sidebar-logout-btn:hover {
  background: rgba(239, 68, 68, 0.22);
  color: #ffffff;
  border-color: rgba(239, 68, 68, 0.4);
}

.sidebar-profile-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 4px;
}

.profile-card-info strong {
  display: block;
  font-size: 12px;
  color: #f3fbf6;
  font-weight: 600;
}

.profile-card-info small {
  display: block;
  color: #8dbcb0;
  font-size: 10px;
}

/* Topbar & Header */
.main-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 36px;
  border-bottom: 1px solid #e2e8e4;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 30;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #7b948f;
}

.breadcrumb-workspace {
  color: #8da49f;
}

.breadcrumb-sep {
  color: #cbd5e1;
}

.breadcrumb-current {
  color: #1a423e;
  font-weight: 700;
}

.realtime-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  background: #e6f7f0;
  border: 1px solid #c2ebd9;
  border-radius: 20px;
  color: #166534;
  font-size: 11px;
  font-weight: 600;
}

.realtime-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.25);
  animation: pulse-dot 2s infinite;
}

@keyframes pulse-dot {
  0% { transform: scale(0.95); opacity: 0.8; }
  50% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.2); }
  100% { transform: scale(0.95); opacity: 0.8; }
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 240px;
  padding: 7px 11px;
  border: 1px solid #dce5e0;
  background: #ffffff;
  border-radius: 8px;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.search-box:focus-within {
  border-color: #4a9183;
  box-shadow: 0 0 0 3px rgba(74, 145, 131, 0.12);
}

.search-icon {
  color: #8da49f;
  margin-right: 8px;
  flex-shrink: 0;
}

.search-box input {
  border: 0;
  outline: 0;
  width: 100%;
  font-size: 12px;
  color: #18302e;
  background: transparent;
}

.search-clear {
  color: #94a3b8;
  background: transparent;
  padding: 0;
  display: grid;
  place-items: center;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  color: #4d6d67;
  border-radius: 8px;
  transition: background 0.15s, color 0.15s;
  position: relative;
}

.icon-button:hover, .icon-button.active {
  background: #eef5f1;
  color: #18423e;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #e06d53;
  color: #ffffff;
  font-size: 9px;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  padding: 0 4px;
  border: 2px solid #ffffff;
}

.user-profile-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px 4px 5px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  border-radius: 24px;
  transition: border-color 0.15s, background 0.15s;
}

.user-profile-trigger:hover, .user-profile-trigger.active {
  border-color: #b7d1c8;
  background: #f8fbf9;
}

.user-info-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.user-name {
  font-size: 12px;
  font-weight: 700;
  color: #1a3c39;
  line-height: 1.2;
}

.role-pill {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.role-pill.admin {
  color: #b45309;
}

.role-pill.emp {
  color: #0d9488;
}

.chevron-icon {
  color: #94a3b8;
  margin-left: 2px;
}

/* Popover Dropdowns */
.popover-wrapper {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 12px 30px rgba(18, 48, 44, 0.12), 0 4px 8px rgba(18, 48, 44, 0.04);
  z-index: 50;
}

.notification-popover {
  width: 320px;
}

.popover-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #edf2ef;
}

.popover-header strong {
  font-size: 13px;
  color: #1a423e;
}

.badge-count {
  font-size: 10px;
  font-weight: 700;
  background: #fee2e2;
  color: #dc2626;
  padding: 2px 6px;
  border-radius: 10px;
}

.text-action-link {
  font-size: 11px;
  font-weight: 600;
  color: #1b635e;
  background: transparent;
  padding: 0;
}

.text-action-link:hover {
  text-decoration: underline;
}

.popover-body {
  max-height: 280px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f3;
  transition: background 0.15s;
  cursor: pointer;
}

.notification-item:hover {
  background: #f8fbf9;
}

.notif-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 4px;
  flex-shrink: 0;
}

.notif-indicator.alert { background: #ef4444; }
.notif-indicator.info { background: #3b82f6; }
.notif-indicator.success { background: #10b981; }

.notif-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.notif-title {
  font-size: 12px;
  font-weight: 700;
  color: #1a3c39;
}

.notif-time {
  font-size: 10px;
  color: #94a3b8;
}

.notif-desc {
  margin: 3px 0 0;
  font-size: 11px;
  color: #64748b;
  line-height: 1.35;
}

.profile-popover {
  width: 250px;
  padding: 14px;
}

.profile-popover-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.profile-name {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #183d39;
}

.profile-email {
  display: block;
  font-size: 11px;
  color: #64748b;
}

.role-tag {
  display: inline-block;
  margin-top: 3px;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
}

.role-tag.admin {
  background: #fef3c7;
  color: #92400e;
}

.role-tag.emp {
  background: #ccfbf1;
  color: #0f766e;
}

.popover-divider {
  height: 1px;
  background: #edf2ef;
  margin: 12px 0;
}

.popover-label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  color: #8da49f;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
}

.role-toggle-group {
  display: flex;
  gap: 6px;
}

.role-toggle-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 8px;
  border: 1px solid #e2e8e4;
  border-radius: 6px;
  background: #f8fafc;
  color: #475569;
  font-size: 11px;
  font-weight: 600;
  transition: all 0.15s;
}

.role-toggle-btn.active {
  background: #14534f;
  color: #ffffff;
  border-color: #14534f;
}

.logout-menu-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 9px;
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  transition: background 0.15s;
}

.logout-menu-button:hover {
  background: #fee2e2;
}

/* Page Content & Views */
.page-content {
  padding: 30px 36px 40px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.overview-container, .view-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dashboard-hero-row, .view-heading-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.eyebrow {
  margin: 0 0 6px;
  color: #7b948f;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 10px;
  font-weight: 700;
}

.hero-title, .view-title {
  margin: 0 0 6px;
  font: 800 26px/1.2 'Manrope', sans-serif;
  letter-spacing: -0.8px;
  color: #143835;
}

.spark-icon {
  color: #e6a461;
}

.hero-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  background: #195f5c;
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(25, 95, 92, 0.18);
  transition: transform 0.15s, background 0.15s;
}

.primary-button:hover {
  background: #134d4a;
  transform: translateY(-1px);
}

.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 15px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid #dce5e0;
  background: #ffffff;
  color: #334155;
}

.full-width {
  width: 100%;
}

/* KPI Stat Grid */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(18, 48, 44, 0.03);
}

.stat-icon-wrapper {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.stat-icon-wrapper.teal { background: #e0f2fe; color: #0284c7; }
.stat-icon-wrapper.emerald { background: #dcfce7; color: #16a34a; }
.stat-icon-wrapper.amber { background: #fef3c7; color: #d97706; }
.stat-icon-wrapper.rose { background: #fee2e2; color: #e11d48; }
.stat-icon-wrapper.indigo { background: #ede9fe; color: #7c3aed; }

.stat-data {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.stat-number {
  font: 800 24px 'Manrope', sans-serif;
  color: #153835;
  letter-spacing: -0.6px;
}

.stat-denom {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 600;
}

.stat-trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 600;
}

.stat-trend.positive { color: #16a34a; }
.stat-trend.neutral { color: #64748b; }
.stat-trend.warning { color: #e11d48; }

/* Bento Grid Layout */
.bento-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 16px;
}

.bento-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel {
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(18, 48, 44, 0.03);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f4f2;
}

.panel-header h2 {
  margin: 0;
  font: 700 14px 'Manrope', sans-serif;
  color: #173b37;
}

.panel-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  color: #1d6a66;
  font-size: 11px;
  font-weight: 700;
  padding: 0;
}

.badge-pill-live {
  background: #dcfce7;
  color: #166534;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 10px;
}

.badge-count-warning {
  background: #fee2e2;
  color: #dc2626;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 10px;
}

/* Attendance Pulse Gauge */
.attendance-gauge-wrap {
  display: flex;
  align-items: center;
  padding: 14px 20px 16px;
  gap: 20px;
  border-bottom: 1px solid #f0f4f2;
}

.attendance-metric-block strong {
  display: block;
  font: 800 30px 'Manrope', sans-serif;
  color: #143d39;
  line-height: 1;
}

.attendance-metric-block span {
  font-size: 11px;
  color: #64748b;
}

.circular-progress-badge {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(closest-side, white 76%, transparent 77% 100%), conic-gradient(#16a34a 0% 83%, #e2e8f0 83% 100%);
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}

.progress-value {
  font-size: 13px;
  font-weight: 800;
  color: #143d39;
  line-height: 1;
}

.progress-sub {
  font-size: 8px;
  color: #64748b;
  text-transform: uppercase;
}

.attendance-chips-legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-left: auto;
}

.legend-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #64748b;
  min-width: 120px;
}

.legend-chip b {
  margin-left: auto;
  color: #1e293b;
}

.chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.chip-dot.present { background: #16a34a; }
.chip-dot.late { background: #d97706; }
.chip-dot.onleave { background: #f43f5e; }

/* Stream Table */
.stream-table-container {
  display: flex;
  flex-direction: column;
}

.stream-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  border-bottom: 1px solid #f1f5f3;
}

.stream-row:last-child {
  border-bottom: 0;
}

.stream-person {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.person-names strong {
  display: block;
  font-size: 12px;
  color: #1e293b;
  font-weight: 600;
}

.person-names small {
  display: block;
  font-size: 10px;
  color: #64748b;
}

.stream-time {
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

/* Department Progress Bars */
.dept-bars-grid {
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dept-bar-labels {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  margin-bottom: 4px;
}

.dept-name {
  font-weight: 600;
  color: #1e293b;
}

.dept-count {
  color: #64748b;
}

.dept-progress-track {
  height: 6px;
  background: #f1f5f9;
  border-radius: 3px;
  overflow: hidden;
}

.dept-progress-fill {
  height: 100%;
  border-radius: 3px;
}

.dept-progress-fill.engineering { background: #0284c7; }
.dept-progress-fill.design { background: #8b5cf6; }
.dept-progress-fill.people { background: #10b981; }
.dept-progress-fill.marketing { background: #f59e0b; }
.dept-progress-fill.sales { background: #ec4899; }

/* Approval Cards */
.approval-list {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.approval-card {
  padding: 12px;
  border: 1px solid #e2e8e4;
  border-radius: 9px;
  background: #fbfdfc;
}

.approval-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.leave-type-chip {
  font-size: 10px;
  font-weight: 700;
  background: #f1f5f9;
  color: #475569;
  padding: 2px 7px;
  border-radius: 6px;
}

.approval-card-dates {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #64748b;
  margin: 8px 0;
}

.approval-reason {
  color: #0f766e;
  font-style: italic;
}

.approval-action-bar {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}

.btn-approve, .btn-reject {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  transition: opacity 0.15s;
}

.btn-approve {
  background: #10b981;
  color: #ffffff;
}

.btn-reject {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.btn-approve:hover, .btn-reject:hover {
  opacity: 0.9;
}

/* Quick Tools Grid */
.quick-actions-grid {
  padding: 14px 16px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.quick-tool-tile {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  transition: all 0.15s;
}

.quick-tool-tile:hover {
  background: #ffffff;
  border-color: #cbd5e1;
  box-shadow: 0 2px 5px rgba(0,0,0,0.04);
}

/* Employee Punch Clock Card */
.punch-clock-body {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.digital-clock-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px;
  background: linear-gradient(145deg, #0d3835, #174f4b);
  color: #ffffff;
  border-radius: 10px;
  position: relative;
}

.clock-pulse-indicator {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.3);
  animation: pulse-dot 2s infinite;
}

.digital-clock-text {
  font: 800 28px 'Manrope', sans-serif;
  letter-spacing: 0.5px;
  color: #ffffff;
}

.digital-clock-date {
  font-size: 11px;
  color: #9cd4c8;
  margin-top: 2px;
}

.punch-metrics-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 10px 0;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.punch-metric {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.metric-label {
  font-size: 10px;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
}

.metric-value {
  font-size: 13px;
  font-weight: 800;
  margin-top: 2px;
}

.punch-metric-divider {
  width: 1px;
  height: 24px;
  background: #e2e8f0;
}

.punch-button-wrap {
  display: flex;
}

.punch-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.15s;
}

.punch-btn.clock-in {
  background: #16a34a;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
}

.punch-btn.clock-in:hover {
  background: #15803d;
}

.punch-btn.clock-out {
  background: #334155;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(51, 65, 85, 0.2);
}

.punch-btn.clock-out:hover {
  background: #1e293b;
}

/* Weekly Schedule */
.schedule-table {
  display: flex;
  flex-direction: column;
}

.schedule-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 20px;
  border-bottom: 1px solid #f1f5f3;
  font-size: 12px;
}

.schedule-row:last-child {
  border-bottom: 0;
}

.schedule-day strong {
  color: #1e293b;
}

.schedule-times {
  color: #64748b;
}

.schedule-hours {
  color: #0f766e;
  font-weight: 700;
}

/* Balances & Meters */
.balance-meters-wrap {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
}

.balance-type {
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.balance-ratio {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.balance-track {
  height: 8px;
  background: #f1f5f9;
  border-radius: 4px;
  overflow: hidden;
}

.balance-fill {
  height: 100%;
  border-radius: 4px;
}

.balance-fill.pto { background: #0d9488; }
.balance-fill.sick { background: #e11d48; }

/* My Requests List */
.my-requests-list {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.request-item-card {
  padding: 10px 12px;
  background: #fbfdfc;
  border: 1px solid #e2e8e4;
  border-radius: 8px;
}

/* Teammates Away */
.away-list {
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.away-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
}

.away-info strong {
  display: block;
  font-size: 12px;
  color: #1e293b;
}

.away-info small {
  display: block;
  font-size: 10px;
  color: #64748b;
}

/* Empty state */
.empty-panel-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  text-align: center;
}

/* Directory & Table Views */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.filter-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.filter-pill {
  padding: 6px 12px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;
}

.filter-pill:hover {
  background: #f8fafc;
  color: #1e293b;
}

.filter-pill.active {
  background: #195f5c;
  color: #ffffff;
  border-color: #195f5c;
}

.pill-badge {
  background: #e6a461;
  color: #183834;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 10px;
}

.directory-panel {
  overflow: hidden;
}

.directory-header-row, .attendance-header-row, .leave-header-row {
  display: grid;
  padding: 12px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.directory-header-row { grid-template-columns: 1.6fr 1.2fr 1fr 1fr 0.8fr; }
.attendance-header-row { grid-template-columns: 1.6fr 1fr 1fr 1fr 0.8fr; }
.leave-header-row { grid-template-columns: 1.4fr 1.1fr 1.2fr 1fr 0.8fr 0.6fr; }

.directory-rows-container {
  display: flex;
  flex-direction: column;
}

.directory-table-row, .attendance-table-row, .leave-table-row {
  display: grid;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid #f1f5f3;
  font-size: 12px;
  color: #334155;
  transition: background 0.12s;
}

.directory-table-row:hover, .attendance-table-row:hover, .leave-table-row:hover {
  background: #f8fbf9;
}

.directory-table-row:last-child, .attendance-table-row:last-child, .leave-table-row:last-child {
  border-bottom: 0;
}

.directory-table-row { grid-template-columns: 1.6fr 1.2fr 1fr 1fr 0.8fr; }
.attendance-table-row { grid-template-columns: 1.6fr 1fr 1fr 1fr 0.8fr; }
.leave-table-row { grid-template-columns: 1.4fr 1.1fr 1.2fr 1fr 0.8fr 0.6fr; }

.table-person-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.person-name {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.person-email {
  display: block;
  font-size: 11px;
  color: #64748b;
}

.table-role-cell strong {
  display: block;
  font-size: 12px;
  color: #1e293b;
}

.table-role-cell span {
  display: block;
  font-size: 11px;
  color: #64748b;
}

/* Status Pills */
.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
}

.status-pill.present { background: #dcfce7; color: #15803d; }
.status-pill.late { background: #fef3c7; color: #b45309; }
.status-pill.absent { background: #fee2e2; color: #b91c1c; }
.status-pill.on-leave { background: #fef3c7; color: #b45309; }
.status-pill.pending { background: #fef3c7; color: #b45309; }
.status-pill.approved { background: #dcfce7; color: #15803d; }
.status-pill.rejected { background: #fee2e2; color: #b91c1c; }

.btn-action-icon {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  transition: opacity 0.15s;
}

.btn-action-icon.approve { background: #10b981; color: #ffffff; }
.btn-action-icon.reject { background: #fee2e2; color: #dc2626; }
.btn-action-icon:hover { opacity: 0.85; }

.attendance-strip-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.strip-card {
  padding: 14px;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.strip-card span {
  font-size: 11px;
  color: #64748b;
  font-weight: 600;
}

.strip-card strong {
  font: 800 22px 'Manrope', sans-serif;
  color: #1e293b;
}

/* Payroll Cards */
.payroll-hero-card {
  display: flex;
  justify-content: space-between;
  padding: 28px 32px;
  border-radius: 14px;
  background: linear-gradient(135deg, #11423f 0%, #1e5a55 100%);
  color: #ffffff;
  box-shadow: 0 6px 20px rgba(17, 66, 63, 0.15);
}

.hero-label {
  display: block;
  font-size: 11px;
  color: #9ad6c9;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
}

.hero-date, .hero-amount {
  display: block;
  font: 800 28px 'Manrope', sans-serif;
  margin: 6px 0;
  letter-spacing: -0.8px;
}

.hero-amount {
  color: #fed7aa;
}

.hero-sub {
  display: block;
  font-size: 11px;
  color: #c4ebd8;
}

.hero-right {
  text-align: right;
}

.payroll-note-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
}

/* Avatar Utilities */
.avatar {
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #ffffff;
  font-weight: 700;
  flex-shrink: 0;
}

.avatar-small { width: 30px; height: 30px; font-size: 11px; border-radius: 8px; }
.avatar-sm { width: 32px; height: 32px; font-size: 11px; border-radius: 8px; }
.avatar-md { width: 36px; height: 36px; font-size: 12px; border-radius: 10px; }

.admin-avatar { background: #d97706; }
.emp-avatar { background: #0f766e; }

/* Modals & Toasts */
.modal-backdrop {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(10, 31, 29, 0.55);
  backdrop-filter: blur(4px);
  z-index: 100;
}

.modal-card {
  width: min(100%, 440px);
  padding: 24px;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 20px 50px rgba(10, 31, 29, 0.25);
  animation: modal-enter 0.18s ease-out;
}

@keyframes modal-enter {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.modal-header h2 {
  margin: 0;
  font: 800 20px 'Manrope', sans-serif;
  color: #173b37;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-field span {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}

.form-field input, .form-field select {
  padding: 10px 12px;
  border: 1px solid #dce5e0;
  border-radius: 8px;
  font-size: 13px;
  color: #1e293b;
  outline: none;
  background: #fbfdfc;
  transition: border-color 0.15s;
}

.form-field input:focus, .form-field select:focus {
  border-color: #195f5c;
  box-shadow: 0 0 0 3px rgba(25, 95, 92, 0.1);
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  color: #ffffff;
  border-radius: 10px;
  background: #144f4c;
  box-shadow: 0 10px 25px rgba(20, 79, 76, 0.28);
  font-size: 13px;
  font-weight: 600;
  z-index: 150;
  animation: toast-in 0.2s ease-out;
}

@keyframes toast-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.loading-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: #e6a461;
  animation: load 1.2s infinite ease-in-out;
  z-index: 200;
}

@keyframes load {
  0% { transform: translateX(-100%); }
  50% { transform: translateX(0); }
  100% { transform: translateX(100%); }
}

.mobile-menu-btn {
  display: none;
  flex-direction: column;
  gap: 4px;
  background: transparent;
  padding: 6px;
}

.menu-bar {
  width: 18px;
  height: 2px;
  background: #334155;
  border-radius: 1px;
}

/* Login Page Styles */
.login-page {
  display: flex;
  min-height: 100vh;
}

.login-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 40px 48px;
  background: linear-gradient(160deg, #0d3331 0%, #19524e 100%);
  color: #d7e9e3;
  position: relative;
  overflow: hidden;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f3fbf6;
  font: 800 22px 'Manrope', sans-serif;
  letter-spacing: -1px;
  position: relative;
  z-index: 1;
}

.login-hero {
  position: relative;
  z-index: 1;
}

.login-hero h2 {
  margin: 0 0 16px;
  font: 800 36px/1.25 'Manrope', sans-serif;
  letter-spacing: -1.2px;
  color: #ffffff;
}

.login-hero p {
  margin: 0 0 24px;
  max-width: 380px;
  color: #a4c9c1;
  font-size: 14px;
  line-height: 1.6;
}

.login-features {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.login-feature {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #cde4dc;
  font-size: 13px;
}

.feature-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #e6a461;
}

.login-footer {
  position: relative;
  z-index: 1;
  color: #7ba89f;
  font-size: 11px;
}

.login-right {
  flex: 0 0 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #f8fafc;
}

.login-card {
  width: 100%;
  max-width: 390px;
}

.login-card h1 {
  margin: 0 0 6px;
  font: 800 24px 'Manrope', sans-serif;
  letter-spacing: -0.8px;
  color: #143835;
}

.login-sub {
  margin: 0 0 24px;
  color: #64748b;
  font-size: 13px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field > span {
  color: #475569;
  font-size: 11px;
  font-weight: 700;
}

.input-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border: 1px solid #dce5e0;
  border-radius: 8px;
  background: #ffffff;
  transition: border-color 0.15s;
}

.input-wrap:focus-within {
  border-color: #195f5c;
  box-shadow: 0 0 0 3px rgba(25, 95, 92, 0.1);
}

.input-wrap svg {
  color: #94a3b8;
  flex-shrink: 0;
}

.input-wrap input {
  border: 0;
  outline: none;
  width: 100%;
  font-size: 13px;
  color: #1e293b;
  background: transparent;
}

.toggle-pw {
  background: transparent;
  color: #94a3b8;
  padding: 0;
}

.login-error {
  margin: 0;
  padding: 9px 12px;
  border-radius: 8px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 12px;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  color: #94a3b8;
  font-size: 11px;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8e4;
}

.google-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 11px;
  border: 1px solid #dce5e0;
  border-radius: 8px;
  background: #ffffff;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.15s;
}

.google-button:hover {
  background: #f8fafc;
}

.rbac-section {
  margin-top: 22px;
}

.rbac-label {
  margin: 0 0 8px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 10px;
  font-weight: 700;
}

.rbac-buttons {
  display: flex;
  gap: 8px;
}

.rbac-button {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  text-align: left;
  transition: all 0.15s;
}

.rbac-button:hover {
  border-color: #94a3b8;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}

.rbac-button svg {
  color: #0f766e;
  flex-shrink: 0;
}

.rbac-button strong {
  display: block;
  color: #1e293b;
  font-size: 11px;
  font-weight: 700;
}

.rbac-button span {
  display: block;
  color: #64748b;
  font-size: 10px;
}

.toggle-mode {
  margin: 20px 0 0;
  text-align: center;
  color: #64748b;
  font-size: 12px;
}

.toggle-mode button {
  color: #195f5c;
  font-weight: 700;
  background: transparent;
  padding: 0;
}

/* Responsive Breakpoints */
@media (max-width: 1080px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .bento-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .login-left { display: none; }
  .login-right { flex: 1; }
  .sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-100%);
    box-shadow: 0 0 30px rgba(0,0,0,0.25);
  }
  .mobile-nav-open .sidebar {
    transform: translateX(0);
  }
  .mobile-menu-btn {
    display: flex;
  }
  .topbar {
    padding: 0 18px;
  }
  .page-content {
    padding: 20px 18px 30px;
  }
  .search-box {
    width: 160px;
  }
  .directory-header-row, .directory-table-row {
    min-width: 600px;
  }
  .directory-panel {
    overflow-x: auto;
  }
}
`);

console.log('All components and CSS written successfully!');

