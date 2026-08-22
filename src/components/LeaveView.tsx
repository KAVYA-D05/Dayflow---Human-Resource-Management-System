import React, { useState } from 'react';
import { Check, X, Plus, CalendarDays, Clock, Filter } from 'lucide-react';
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
  const d = new Date(`${val}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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

  const pendingCount = baseRequests.filter((r) => r.status === 'Pending').length;
  const approvedCount = baseRequests.filter((r) => r.status === 'Approved').length;

  return (
    <div className="view-container animate-fade-in">
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">{isHrAdmin ? 'Time Off Administration' : 'Personal Time Off'}</p>
          <h1 className="view-title">{isHrAdmin ? 'Leave Requests & Approvals' : 'My Leave Requests & History'}</h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? 'Review and manage time-off applications across all employees.'
              : 'Track the status and historical records of your submitted time-off applications.'}
          </p>
        </div>
        <button className="primary-button" onClick={onRequestLeave}>
          <Plus size={16} /> Apply for Leave
        </button>
      </div>

      {/* KPI Overview Strip */}
      <div className="attendance-strip-grid">
        <div className="strip-card">
          <span className="strip-label">
            <CalendarDays size={14} className="inline mr-1 text-teal-600" />
            Total Requests
          </span>
          <strong className="strip-val">{baseRequests.length}</strong>
          <span className="strip-sub">Total records</span>
        </div>

        <div className="strip-card">
          <span className="strip-label">
            <Clock size={14} className="inline mr-1 text-amber-600" />
            Pending Approval
          </span>
          <strong className="strip-val text-amber-600">{pendingCount}</strong>
          <span className="strip-sub">{isHrAdmin ? 'Needs HR review' : 'Awaiting manager'}</span>
        </div>

        <div className="strip-card">
          <span className="strip-label">
            <Check size={14} className="inline mr-1 text-emerald-600" />
            Approved Leaves
          </span>
          <strong className="strip-val text-emerald-700">{approvedCount}</strong>
          <span className="strip-sub">Active & confirmed</span>
        </div>

        <div className="strip-card">
          <span className="strip-label">
            <CalendarDays size={14} className="inline mr-1 text-indigo-600" />
            PTO Balance Remaining
          </span>
          <strong className="strip-val text-teal-800">14 <small className="text-sm font-semibold">days</small></strong>
          <span className="strip-sub">Standard allocation</span>
        </div>
      </div>

      <div className="filter-bar mt-2">
        <div className="filter-pills">
          {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((tab) => {
            const count = baseRequests.filter((r) => r.status === tab).length;
            return (
              <button
                key={tab}
                className={`filter-pill ${filterTab === tab ? 'active' : ''}`}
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
          <span>Duration & Dates</span>
          <span>Reason / Purpose</span>
          <span>Status</span>
          {isHrAdmin && <span>Review Actions</span>}
        </div>

        <div className="directory-rows-container">
          {filtered.map((req) => {
            const emp = employeeMap.get(req.employee_id);
            const duration = calcDays(req.start_date, req.end_date);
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
                    <span className="person-email">{emp?.department || 'People'} · {emp?.role || 'Specialist'}</span>
                  </div>
                </div>

                <div>
                  <strong className="block text-slate-800 text-xs font-semibold">{req.leave_type}</strong>
                  <span className="text-[11px] text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded inline-block mt-0.5">
                    {duration}
                  </span>
                </div>

                <div className="text-slate-700 text-xs font-medium">
                  {dateLabel(req.start_date)} <span className="text-slate-400">→</span> {dateLabel(req.end_date)}
                </div>

                <div className="text-slate-600 text-xs italic">
                  {req.reason ? `“${req.reason}”` : '—'}
                </div>

                <div>
                  <span className={`status-pill ${req.status.toLowerCase()}`}>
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
                          title="Approve Request"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          className="btn-action-icon reject"
                          onClick={() => void onUpdate(req.id, 'Rejected')}
                          title="Reject Request"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Processed</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="empty-table-state p-8 text-center text-slate-500">
              <CalendarDays size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No leave requests found</p>
              <p className="text-xs text-slate-400 mt-1">There are no records matching your current filter selection.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
