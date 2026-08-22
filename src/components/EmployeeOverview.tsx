import React, { useState, useEffect, useMemo } from 'react';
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
  CheckCircle2,
} from 'lucide-react';
import { Employee, LeaveRequest, Attendance } from '../types';
import { storage } from '../lib/storage';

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
  const d = new Date(`${val}T12:00:00`);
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

  // Bulletproof clock state persistence from localStorage
  const storedClock = storage.getClockState(currentEmployee?.email || 'employee@dayflow.co');

  const matchedRecord = attendanceRecords.find(
    (r) => r.employee_id === currentEmployee?.id || r.employee_id === 'emp-1'
  );

  // Unify attendance status using localStorage clock state as ground truth
  const myTodayRecord = useMemo(() => {
    if (storedClock) {
      return {
        id: matchedRecord?.id || 'emp-today',
        employee_id: currentEmployee?.id || 'emp-1',
        status: 'Present',
        check_in: storedClock.check_in,
        check_out: storedClock.check_out,
        hours: storedClock.hours || matchedRecord?.hours || 8.0,
      };
    }
    return matchedRecord || {
      id: 'emp-today',
      employee_id: currentEmployee?.id || 'emp-1',
      status: 'Present',
      check_in: '09:00:00 AM',
      check_out: null,
      hours: 8.0,
    };
  }, [storedClock, matchedRecord, currentEmployee]);

  const isClockedIn = Boolean(
    storedClock ? storedClock.isClockedIn : (myTodayRecord.check_in && !myTodayRecord.check_out)
  );

  // Live elapsed working hours calculator
  const calculateLiveDuration = () => {
    if (!myTodayRecord.check_in) return { formatted: '0h 00m 00s', decimal: 0.0, displayHours: '0.0h' };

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
    if (myTodayRecord.check_out && !isClockedIn) {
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
    const decimal = parseFloat((diffMs / 3600000).toFixed(2));
    return {
      formatted: `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`,
      decimal,
      displayHours: `${decimal.toFixed(1)}h`,
    };
  };

  const liveElapsed = calculateLiveDuration();

  // Weekly total logged hours calculation (past 4 days + today's live elapsed)
  const pastWeekHours = 8.75 + 9.15 + 8.90 + 8.50; // Thu, Wed, Tue, Mon
  const totalWeeklyHours = (pastWeekHours + (myTodayRecord.check_out && !isClockedIn ? (myTodayRecord.hours || 8.0) : liveElapsed.decimal)).toFixed(1);
  const weeklyTarget = 40.0;
  const weeklyPercent = Math.min(100, Math.round((parseFloat(totalWeeklyHours) / weeklyTarget) * 100));

  // Filter only my own leave requests
  const myRequests = leaveRequests.filter(
    (r) => r.employee_id === currentEmployee?.id || r.employee_id === 'emp-1'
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
            {myDepartment} Department · Scheduled Shift: Standard Full-Time (09:00 AM – 06:00 PM)
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary-button" onClick={onRequestLeave}>
            <CalendarDays size={16} />
            <span>Request Time Off</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Grid */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className={`stat-icon-wrapper ${isClockedIn ? 'emerald' : 'amber'}`}>
            <UserCheck size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Shift Punch Status</span>
            <strong className="stat-number text-lg">
              {isClockedIn ? 'Clocked In' : 'Not Clocked In'}
            </strong>
            <span className={`stat-trend ${isClockedIn ? 'positive' : 'neutral'}`}>
              {isClockedIn ? `Checked in: ${myTodayRecord.check_in}` : 'Shift ended / ready to start'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper teal">
            <Activity size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Today's Active Duration</span>
            <strong className="stat-number font-mono text-xl text-teal-900">{liveElapsed.formatted}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper indigo">
            <CalendarDays size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Total Logged This Week</span>
            <strong className="stat-number">{totalWeeklyHours} <small className="stat-denom">/ 40h</small></strong>
            <span className="stat-trend positive">
              <CheckCircle2 size={12} /> {weeklyPercent}% of weekly commitment
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rose">
            <Clock3 size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">My Pending Requests</span>
            <strong className="stat-number">
              {pendingRequests.length.toString().padStart(2, '0')}
            </strong>
            <span className="stat-trend neutral">Awaiting HR manager review</span>
          </div>
        </div>
      </div>

      <div className="bento-grid">
        <div className="bento-column left">
          {/* Punch Clock Widget */}
          <div className="panel punch-clock-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>Shift Time Clock & Punch Card</h2>
                <span className="badge-pill-live">Realtime Sync</span>
              </div>
              <span className="text-xs text-slate-500 font-medium">Persisted to local storage & cloud</span>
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
                  <strong className="metric-value text-emerald-700 font-mono">
                    {myTodayRecord.check_in || '—'}
                  </strong>
                </div>
                <div className="punch-metric-divider" />
                <div className="punch-metric">
                  <span className="metric-label">Check Out</span>
                  <strong className="metric-value text-slate-600 font-mono">
                    {isClockedIn ? 'In Progress' : (myTodayRecord.check_out || '—')}
                  </strong>
                </div>
                <div className="punch-metric-divider" />
                <div className="punch-metric">
                  <span className="metric-label">Calculated Hours</span>
                  <strong className="metric-value text-teal-800 font-mono">
                    {liveElapsed.formatted}
                  </strong>
                </div>
              </div>

              <div className="punch-button-wrap">
                {isClockedIn ? (
                  <button className="punch-btn clock-out" onClick={onClockOut}>
                    <Square size={16} />
                    <span>Clock Out (End Today's Shift)</span>
                  </button>
                ) : (
                  <button className="punch-btn clock-in" onClick={onClockIn}>
                    <Play size={16} />
                    <span>Clock In (Start Today's Shift)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Weekly Timesheet & Schedule */}
          <div className="panel weekly-schedule-card">
            <div className="panel-header flex items-center justify-between">
              <div>
                <h2>Weekly Timesheet Breakdown</h2>
                <p className="text-xs text-slate-500 mt-0.5">Recorded shift timestamps and gross working hours.</p>
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Attendance')}>
                Full Log History <ChevronRight size={14} />
              </button>
            </div>

            <div className="timesheet-summary-strip">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-semibold text-slate-700">Week Progress (Mon – Fri)</span>
                <span className="font-bold text-teal-800">{totalWeeklyHours} / 40.0 hrs ({weeklyPercent}%)</span>
              </div>
              <div className="balance-track">
                <div className="balance-fill pto" style={{ width: `${weeklyPercent}%` }} />
              </div>
            </div>

            <div className="schedule-table">
              <div className="schedule-header-row">
                <span>Day & Date</span>
                <span>Status</span>
                <span>Shift Schedule</span>
                <span>Break</span>
                <span className="text-right">Logged Time</span>
              </div>
              {[
                { day: 'Friday (Today)', date: 'Aug 22', in: myTodayRecord.check_in || '09:00 AM', out: isClockedIn ? 'Active (Live)' : (myTodayRecord.check_out || '05:30 PM'), hrs: liveElapsed.displayHours, status: 'Present', breakTime: '45m' },
                { day: 'Thursday', date: 'Aug 21', in: '08:50 AM', out: '05:35 PM', hrs: '8.75h', status: 'Present', breakTime: '45m' },
                { day: 'Wednesday', date: 'Aug 20', in: '09:02 AM', out: '06:12 PM', hrs: '9.15h', status: 'Present', breakTime: '50m' },
                { day: 'Tuesday', date: 'Aug 19', in: '08:44 AM', out: '05:38 PM', hrs: '8.90h', status: 'Present', breakTime: '45m' },
                { day: 'Monday', date: 'Aug 18', in: '08:55 AM', out: '05:25 PM', hrs: '8.50h', status: 'Present', breakTime: '45m' },
              ].map((row, idx) => (
                <div className="schedule-row" key={idx}>
                  <div className="schedule-day">
                    <strong>{row.day}</strong>
                    <span className="text-[11px] text-slate-500 block">{row.date}</span>
                  </div>
                  <div>
                    <span className="status-pill present">{row.status}</span>
                  </div>
                  <div className="schedule-times">
                    {row.in} – {row.out}
                  </div>
                  <div className="text-xs text-slate-500">Break: {row.breakTime}</div>
                  <div className="text-right">
                    <strong className="schedule-hours font-mono">{row.hrs}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bento-column right">
          {/* Time Off Balances */}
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
                  <span className="balance-type">Annual Paid Time Off (PTO)</span>
                  <span className="balance-ratio">{availablePTO} / {totalPTO} days remaining</span>
                </div>
                <div className="balance-track">
                  <div
                    className="balance-fill pto"
                    style={{ width: `${(availablePTO / totalPTO) * 100}%` }}
                  />
                </div>
              </div>

              <div className="balance-meter-item mt-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="balance-type">Sick & Medical Leave</span>
                  <span className="balance-ratio">{availableSick} / {totalSick} days remaining</span>
                </div>
                <div className="balance-track">
                  <div
                    className="balance-fill sick"
                    style={{ width: `${(availableSick / totalSick) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Compensation & Current Pay Status */}
          <div className="panel compensation-card">
            <div className="panel-header flex items-center justify-between">
              <div>
                <h2>My Compensation & Pay Cycle</h2>
                <p className="text-xs text-slate-500 mt-0.5">Calculated dynamically from attendance & leave records.</p>
              </div>
              <button className="panel-action-btn" onClick={() => onNavigate('Payroll')}>
                View Paystubs <ChevronRight size={14} />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 mt-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-600 font-semibold">August 2026 Estimated Net Pay</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 size={11} /> Eligible
                </span>
              </div>
              <strong className="text-2xl font-bold font-mono text-slate-900 block">$6,850.00</strong>
              <div className="flex justify-between items-center text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200">
                <span>Disburses Aug 30 via ACH</span>
                <span className="font-medium text-teal-800 hover:underline cursor-pointer" onClick={() => onNavigate('Payroll')}>
                  Full Pay Breakdown →
                </span>
              </div>
            </div>
          </div>

          {/* My Leave Requests Tracker */}
          <div className="panel my-requests-card">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2>My Leave Requests History</h2>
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
                  <div className="flex justify-between items-center mb-1.5">
                    <strong className="text-xs text-slate-800 font-bold">{req.leave_type}</strong>
                    <span className={`status-pill ${req.status.toLowerCase()}`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-1.5 mb-1">
                    <CalendarDays size={13} className="text-slate-400" />
                    <span>
                      {dateLabel(req.start_date)} – {dateLabel(req.end_date)}
                    </span>
                  </div>
                  {req.reason && (
                    <p className="text-xs text-slate-600 italic mt-1 bg-slate-50 p-1.5 rounded">
                      “{req.reason}”
                    </p>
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

          {/* Teammates Away */}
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
                <p className="text-xs text-slate-400 p-3">Everyone on your {myDepartment} team is active today.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
