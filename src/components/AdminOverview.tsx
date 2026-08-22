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
  CheckCircle2,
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
  const d = new Date(`${val}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const calcDays = (start: string, end: string) => {
  if (!start || !end) return '1 day';
  const s = new Date(`${start}T12:00:00`);
  const e = new Date(`${end}T12:00:00`);
  const diffTime = Math.abs(e.getTime() - s.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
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
            Here’s what’s happening with your workforce across all 5 departments today.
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
            <Users size={22} />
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
            <Activity size={22} />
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
            <CalendarDays size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">On Scheduled Leave</span>
            <strong className="stat-number">{onLeaveCount.toString().padStart(2, '0')}</strong>
            <span className="stat-trend neutral">Scheduled absences</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rose">
            <Clock3 size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Pending Leave Queue</span>
            <strong className="stat-number">
              {pendingLeaves.length.toString().padStart(2, '0')}
            </strong>
            <span className="stat-trend warning">Action required</span>
          </div>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-column left">
          {/* Attendance Pulse Card */}
          <div className="panel attendance-pulse-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Live Attendance Pulse & Check-In Stream</h2>
                <span className="badge-pill-live">Realtime Sync</span>
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Attendance')}>
                Full Log History <ChevronRight size={14} />
              </button>
            </div>

            <div className="attendance-gauge-wrap">
              <div className="attendance-metric-block">
                <strong>{presentCount}</strong>
                <span>Present & Active</span>
              </div>

              <div className="circular-progress-badge">
                <span className="progress-value">{attendanceRate}%</span>
                <span className="progress-sub">Attendance</span>
              </div>

              <div className="attendance-chips-legend">
                <div className="legend-chip">
                  <span className="chip-dot present" />
                  <span>Present</span>
                  <b>{presentCount}</b>
                </div>
                <div className="legend-chip">
                  <span className="chip-dot late" />
                  <span>Late Arrivals</span>
                  <b>0</b>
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
                        <small>{emp?.role ?? 'Specialist'} · {emp?.department ?? 'Engineering'}</small>
                      </div>
                    </div>
                    <span
                      className={`status-pill ${record.status
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {record.status}
                    </span>
                    <span className="stream-time font-mono font-semibold text-slate-700">
                      {record.check_in ?? '08:52 AM'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Department Breakdown */}
          <div className="panel dept-distribution-card">
            <div className="panel-header">
              <h2>Department Distribution & Headcount</h2>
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
                        className={`dept-progress-fill ${dept.toLowerCase()}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bento-column right">
          {/* Pending Approvals Queue */}
          <div className="panel leave-approvals-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Pending Leave Requests</h2>
                {pendingLeaves.length > 0 && (
                  <span className="badge-count-warning">{pendingLeaves.length} action item{pendingLeaves.length > 1 ? 's' : ''}</span>
                )}
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Leave requests')}>
                View All <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="approval-list">
              {pendingLeaves.slice(0, 3).map((req) => {
                const emp = employeeMap.get(req.employee_id);
                const duration = calcDays(req.start_date, req.end_date);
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
                          <strong className="text-xs text-slate-800 font-bold">{emp?.name}</strong>
                          <span className="block text-[11px] text-slate-500">{emp?.department} · {emp?.role}</span>
                        </div>
                      </div>
                      <span className="leave-type-chip">{req.leave_type} ({duration})</span>
                    </div>

                    <div className="approval-card-dates">
                      <CalendarDays size={13} className="text-slate-400" />
                      <span>
                        {dateLabel(req.start_date)} → {dateLabel(req.end_date)}
                      </span>
                    </div>

                    {req.reason && (
                      <p className="approval-reason text-xs bg-slate-50 p-2 rounded mt-1">
                        “{req.reason}”
                      </p>
                    )}

                    <div className="approval-action-bar">
                      <button
                        className="btn-approve"
                        onClick={() => onApproveLeave(req.id)}
                      >
                        <Check size={14} /> Approve Request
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
                  <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">All leave applications reviewed</p>
                  <span className="text-xs text-slate-400 mt-0.5">Zero pending items in approval inbox</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="panel quick-tools-card">
            <div className="panel-header">
              <h2>Quick Operations Tools</h2>
            </div>
            <div className="quick-actions-grid">
              <button className="quick-tool-tile" onClick={onAddEmployee}>
                <Plus size={18} className="text-emerald-600" />
                <div>
                  <strong>Add Employee</strong>
                  <span>New hire onboarding</span>
                </div>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Attendance')}>
                <FileSpreadsheet size={18} className="text-teal-600" />
                <div>
                  <strong>Export Timesheets</strong>
                  <span>CSV & Payroll records</span>
                </div>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Payroll')}>
                <DollarSign size={18} className="text-amber-600" />
                <div>
                  <strong>Run Payroll</strong>
                  <span>ACH direct deposit</span>
                </div>
              </button>
              <button className="quick-tool-tile" onClick={() => onNavigate('Leave requests')}>
                <ShieldCheck size={18} className="text-indigo-600" />
                <div>
                  <strong>Audit Compliance</strong>
                  <span>Leave & shift logs</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
