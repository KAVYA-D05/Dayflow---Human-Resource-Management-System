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
