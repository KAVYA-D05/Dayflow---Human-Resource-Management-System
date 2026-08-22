import React, { useState, useEffect } from 'react';
import {
  Clock3,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Filter,
  Download,
  Calendar,
} from 'lucide-react';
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
  const [tab, setTab] = useState<'today' | 'history'>('today');
  const [filterDept, setFilterDept] = useState('All');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const userDept = currentEmployee?.department || 'Design';

  // Scope to department if employee, or full workforce if HR admin
  const baseEmployees = isHrAdmin
    ? employees
    : employees.filter(
        (e) =>
          e.department.toLowerCase() === userDept.toLowerCase() ||
          e.id === currentEmployee?.id
      );

  const filteredEmployees = isHrAdmin && filterDept !== 'All'
    ? baseEmployees.filter((e) => e.department === filterDept)
    : baseEmployees;

  // Live elapsed time calculation
  const getLiveHours = (checkInStr: string | null, checkOutStr: string | null) => {
    if (!checkInStr) return { formatted: '0h 00m', decimal: 0.0 };

    let checkInDate = new Date();
    if (checkInStr.includes('T')) {
      checkInDate = new Date(checkInStr);
    } else {
      const match = checkInStr.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
      if (match) {
        let hrs = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const mer = match[4];
        if (mer) {
          if (mer.toUpperCase() === 'PM' && hrs < 12) hrs += 12;
          if (mer.toUpperCase() === 'AM' && hrs === 12) hrs = 0;
        }
        checkInDate.setHours(hrs, mins, 0, 0);
      }
    }

    let endDate = now;
    if (checkOutStr) {
      if (checkOutStr.includes('T')) {
        endDate = new Date(checkOutStr);
      } else {
        const matchOut = checkOutStr.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
        if (matchOut) {
          let hrs = parseInt(matchOut[1], 10);
          const mins = parseInt(matchOut[2], 10);
          const mer = matchOut[4];
          if (mer) {
            if (mer.toUpperCase() === 'PM' && hrs < 12) hrs += 12;
            if (mer.toUpperCase() === 'AM' && hrs === 12) hrs = 0;
          }
          endDate = new Date();
          endDate.setHours(hrs, mins, 0, 0);
        }
      }
    }

    const diffMs = Math.max(0, endDate.getTime() - checkInDate.getTime());
    const totalMins = Math.floor(diffMs / 60000);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    const decimal = parseFloat((diffMs / 3600000).toFixed(1));
    return { formatted: `${h}h ${m.toString().padStart(2, '0')}m`, decimal };
  };

  // Today's records
  const todayRecords = filteredEmployees.map((emp) => {
    const isMe = emp.id === currentEmployee?.id;
    const rec = attendance.find((a) => a.employee_id === emp.id) || {
      id: `rec-${emp.id}`,
      employee_id: emp.id,
      status: emp.status === 'On leave' ? 'On leave' : 'Present',
      check_in: emp.status === 'On leave' ? null : isMe ? '09:00 AM' : '08:52 AM',
      check_out: null,
      hours: 8.0,
    };
    const live = getLiveHours(rec.check_in, rec.check_out);
    return {
      employee: emp,
      record: rec,
      liveHours: rec.check_out ? `${rec.hours || 8.0}h` : live.formatted,
      numericHours: rec.check_out ? (rec.hours || 8.0) : live.decimal,
      isActive: Boolean(rec.check_in && !rec.check_out),
    };
  });

  const presentCount = todayRecords.filter(
    (r) => r.record.status === 'Present' || r.record.status === 'Late'
  ).length;
  const onLeaveCount = todayRecords.filter((r) => r.record.status === 'On leave').length;
  const totalTodayHours = todayRecords
    .reduce((acc, r) => acc + (r.numericHours || 0), 0)
    .toFixed(1);

  // Multi-day comprehensive timesheet history data
  const historyLogs = [
    { date: 'Aug 22, 2026 (Today)', day: 'Friday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '09:00 AM', out: 'Active (Live)', breakTime: '45m', totalHours: 'Live', status: 'Present', ot: '+0.0h' },
    { date: 'Aug 21, 2026', day: 'Thursday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '08:50 AM', out: '05:35 PM', breakTime: '45m', totalHours: '8.75h', status: 'Present', ot: '+0.75h' },
    { date: 'Aug 20, 2026', day: 'Wednesday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '09:02 AM', out: '06:12 PM', breakTime: '50m', totalHours: '9.15h', status: 'Present', ot: '+1.15h' },
    { date: 'Aug 19, 2026', day: 'Tuesday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '08:44 AM', out: '05:38 PM', breakTime: '45m', totalHours: '8.90h', status: 'Present', ot: '+0.90h' },
    { date: 'Aug 18, 2026', day: 'Monday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '08:55 AM', out: '05:25 PM', breakTime: '45m', totalHours: '8.50h', status: 'Present', ot: '+0.50h' },
    { date: 'Aug 15, 2026', day: 'Friday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '08:48 AM', out: '05:30 PM', breakTime: '45m', totalHours: '8.70h', status: 'Present', ot: '+0.70h' },
    { date: 'Aug 14, 2026', day: 'Thursday', empName: currentEmployee?.name || 'Olivia Rhye', role: currentEmployee?.role || 'Product Designer', dept: userDept, in: '09:00 AM', out: '05:30 PM', breakTime: '45m', totalHours: '8.50h', status: 'Present', ot: '+0.50h' },
  ];

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">{isHrAdmin ? 'Company Operations' : `${userDept} Department Operations`}</p>
          <h1 className="view-title">
            {isHrAdmin ? 'Attendance & Punch Logs' : `${userDept} Attendance & Timesheets`}
          </h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? 'Real-time check-in logs, calculated shift duration, and historical audit trail.'
              : `Track daily punch logs, shift hours, and weekly timesheet compliance for your ${userDept} team.`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="tab-pill-group">
            <button
              className={`tab-pill-btn ${tab === 'today' ? 'active' : ''}`}
              onClick={() => setTab('today')}
            >
              Today's Live Board
            </button>
            <button
              className={`tab-pill-btn ${tab === 'history' ? 'active' : ''}`}
              onClick={() => setTab('history')}
            >
              Timesheet History
            </button>
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="attendance-strip-grid">
        <div className="strip-card">
          <span className="strip-label">
            <CalendarDays size={14} className="inline mr-1 text-teal-600" />
            {isHrAdmin ? 'Total Expected' : 'Team Members'}
          </span>
          <strong className="strip-val">{filteredEmployees.length}</strong>
          <span className="strip-sub">Active roster</span>
        </div>

        <div className="strip-card">
          <span className="strip-label">
            <CheckCircle2 size={14} className="inline mr-1 text-emerald-600" />
            Present Today
          </span>
          <strong className="strip-val text-emerald-700">{presentCount}</strong>
          <span className="strip-sub text-emerald-600 font-semibold">
            {Math.round((presentCount / (filteredEmployees.length || 1)) * 100)}% check-in rate
          </span>
        </div>

        <div className="strip-card">
          <span className="strip-label">
            <Clock3 size={14} className="inline mr-1 text-indigo-600" />
            Total Hours Logged Today
          </span>
          <strong className="strip-val text-teal-800">{totalTodayHours} <small className="text-sm font-semibold">hrs</small></strong>
          <span className="strip-sub">Ticking in real time</span>
        </div>

        <div className="strip-card">
          <span className="strip-label">
            <AlertCircle size={14} className="inline mr-1 text-rose-500" />
            On Scheduled Leave
          </span>
          <strong className="strip-val text-rose-600">{onLeaveCount}</strong>
          <span className="strip-sub">Approved absences</span>
        </div>
      </div>

      {/* Today's Punch Board */}
      {tab === 'today' && (
        <div className="panel directory-panel mt-6">
          <div className="panel-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2>Today's Live Shift Check-In Board</h2>
              <span className="badge-pill-live">Realtime Sync</span>
            </div>

            {isHrAdmin && (
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-slate-400" />
                <select
                  className="filter-select text-xs"
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                >
                  <option>All</option>
                  <option>Engineering</option>
                  <option>Design</option>
                  <option>People</option>
                  <option>Marketing</option>
                  <option>Sales</option>
                </select>
              </div>
            )}
          </div>

          <div className="attendance-header-row">
            <span>Team Member</span>
            <span>Role & Department</span>
            <span>Status</span>
            <span>Punch In</span>
            <span>Punch Out</span>
            <span>Calculated Hours</span>
          </div>

          <div className="directory-rows-container">
            {todayRecords.map(({ employee, record, liveHours, isActive }) => {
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
                      <span className="person-email">{employee.email}</span>
                    </div>
                  </div>

                  <div className="table-role-cell">
                    <strong>{employee.role}</strong>
                    <span>{employee.department}</span>
                  </div>

                  <div>
                    <span
                      className={`status-pill ${
                        record.status.toLowerCase().replace(' ', '-')
                      }`}
                    >
                      {record.status}
                    </span>
                  </div>

                  <div className="font-medium text-slate-700">
                    {record.check_in || '—'}
                  </div>

                  <div className="font-medium text-slate-700">
                    {record.check_out || (isActive ? <span className="text-emerald-600 font-semibold flex items-center gap-1"><span className="realtime-dot inline-block" /> Active</span> : '—')}
                  </div>

                  <div>
                    <strong className="font-mono text-teal-800 text-sm">
                      {liveHours}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detailed Timesheet History */}
      {tab === 'history' && (
        <div className="panel directory-panel mt-6">
          <div className="panel-header flex items-center justify-between">
            <div>
              <h2>Timesheet & Working Hours Audit Trail</h2>
              <p className="text-xs text-slate-500 mt-0.5">Comprehensive breakdown of daily punches, breaks, gross hours, and overtime.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-md">
                Total Week Logged: <strong>44.05 hrs</strong>
              </span>
            </div>
          </div>

          <div className="timesheet-header-row">
            <span>Date & Day</span>
            <span>Shift Schedule</span>
            <span>Check In</span>
            <span>Check Out</span>
            <span>Break</span>
            <span>Net Work Hours</span>
            <span>Overtime</span>
            <span>Status</span>
          </div>

          <div className="directory-rows-container">
            {historyLogs.map((log, idx) => (
              <div className="timesheet-table-row" key={idx}>
                <div>
                  <strong className="block text-slate-800 text-xs">{log.date}</strong>
                  <span className="text-[11px] text-slate-500">{log.day}</span>
                </div>

                <div className="text-xs text-slate-600">
                  Standard (09:00 AM – 06:00 PM)
                </div>

                <div className="font-medium text-slate-700 text-xs">
                  {log.in}
                </div>

                <div className="font-medium text-slate-700 text-xs">
                  {log.out}
                </div>

                <div className="text-slate-500 text-xs">
                  {log.breakTime}
                </div>

                <div>
                  <strong className="font-mono text-teal-800 text-xs font-bold">
                    {log.totalHours}
                  </strong>
                </div>

                <div className="text-xs font-semibold text-emerald-700">
                  {log.ot}
                </div>

                <div>
                  <span className="status-pill present">
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
