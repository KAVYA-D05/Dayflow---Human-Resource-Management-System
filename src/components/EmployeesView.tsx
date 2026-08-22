import React, { useState } from 'react';
import { Plus, MapPin, Briefcase, Calendar } from 'lucide-react';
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
    const matchesSearch = `${emp.name} ${emp.email} ${emp.role} ${emp.department} ${emp.location}`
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
            {isHrAdmin ? 'Company Employee Directory' : `${userDept} Team Directory`}
          </h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? `${employees.length} team members across ${departments.length - 1} departments.`
              : `Collaborating with ${baseEmployees.length} teammates in the ${userDept} department.`}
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
                className={`filter-pill ${selectedDept === dept ? 'active' : ''}`}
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
          <span>Role & Department</span>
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
                      {employee.name} {isMe && <span className="text-teal-600 text-[10px] font-bold bg-teal-50 px-1.5 py-0.5 rounded ml-1">(You)</span>}
                    </strong>
                    <span className="person-email">{employee.email}</span>
                  </div>
                </div>

                <div className="table-role-cell">
                  <strong>{employee.role}</strong>
                  <span>{employee.department}</span>
                </div>

                <div className="table-location-cell">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <MapPin size={14} className="text-slate-400" />
                    {employee.location || 'San Francisco, CA'}
                  </span>
                </div>

                <div className="table-type-cell">
                  <span className="inline-flex items-center gap-1 text-slate-600 font-medium text-xs">
                    <Briefcase size={13} className="text-slate-400" />
                    {employee.employment_type || 'Full-time'}
                  </span>
                </div>

                <div className="table-status-cell">
                  <span
                    className={`status-pill ${
                      employee.status === 'Active' ? 'present' : 'on-leave'
                    }`}
                  >
                    {employee.status}
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="empty-table-state p-8 text-center text-slate-500">
              <p className="font-semibold text-slate-700">No team members match your search</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting your filter or search keywords.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
