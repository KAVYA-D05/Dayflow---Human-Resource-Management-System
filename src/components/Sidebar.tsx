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
  const personName = isHrAdmin
    ? (profile?.name && profile.name !== 'HR Admin' && profile.name !== 'Team Member' ? profile.name : 'Jordan Davis')
    : (profile?.name && profile.name !== 'Team Member' ? profile.name : 'Olivia Rhye');
  const roleTitle = isHrAdmin ? 'HR Admin · People' : 'Team Member · Design';

  const initials = personName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = isHrAdmin
    ? [
        { label: 'Overview', view: 'Overview', icon: LayoutDashboard },
        { label: 'Employees', view: 'Employees', icon: Users },
        { label: 'Attendance', view: 'Attendance', icon: Clock3 },
        { label: 'Leave requests', view: 'Leave requests', icon: CalendarDays, count: pendingLeaveCount },
        { label: 'Payroll', view: 'Payroll', icon: FileText },
      ]
    : [
        { label: 'Overview', view: 'Overview', icon: LayoutDashboard },
        { label: 'Attendance', view: 'Attendance', icon: Clock3 },
        { label: 'Leave requests', view: 'Leave requests', icon: CalendarDays },
        { label: 'Payroll', view: 'Payroll', icon: FileText },
        { label: 'Team', view: 'Team', icon: Users },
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
        {navItems.map(({ label, view, icon: Icon, count }) => {
          const isActive =
            activeView === view ||
            (view === 'Team' && activeView === 'Employees') ||
            (view === 'Employees' && activeView === 'Team');
          return (
            <button
              key={label}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveView(view)}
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
              <span>Design Team Workspace</span>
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
            <strong className="truncate">{personName}</strong>
            <small>{roleTitle}</small>
          </div>
        </div>
      </div>
    </aside>
  );
};
