import React, { useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  X,
  ShieldCheck,
  Building2,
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
  onNavigate,
  onToggleMobileMenu,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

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

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <span className="hamburger-bar" />
          <span className="hamburger-bar" />
          <span className="hamburger-bar" />
        </button>

        <nav className="breadcrumbs" aria-label="Breadcrumb navigation">
          <span className="crumb-app">Dayflow</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-active">
            {activeView === 'Employees' && !isHrAdmin ? 'Team' : activeView}
          </span>
        </nav>

        <div className="live-sync-indicator" title="Local real-time synchronization active">
          <span className="sync-pulse-dot" />
          <span className="sync-text">Live Workspace</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            placeholder={isHrAdmin ? 'Search employees, records…' : 'Search teammates…'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Notifications Center */}
        <div className="popover-wrapper">
          <button
            className={`icon-btn ${showNotifications ? 'active' : ''}`}
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfilePopover(false);
            }}
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={17} />
            {pendingLeaveCount > 0 && <span className="notification-badge">{pendingLeaveCount}</span>}
          </button>

          {showNotifications && (
            <div className="dropdown-menu notifications-popover animate-scale-in">
              <div className="dropdown-header">
                <strong>Notifications</strong>
                <span className="badge-counter">{pendingLeaveCount} Pending</span>
              </div>
              <div className="dropdown-body">
                {pendingLeaveCount > 0 ? (
                  <div
                    className="notification-item unread cursor-pointer hover:bg-slate-50 transition"
                    onClick={() => {
                      onNavigate('Leave requests');
                      setShowNotifications(false);
                    }}
                  >
                    <div className="notif-dot" />
                    <div>
                      <p className="notif-title">
                        {isHrAdmin ? 'Pending Time-Off Requests' : 'Your Leave Application Status'}
                      </p>
                      <p className="notif-time">
                        {isHrAdmin
                          ? `${pendingLeaveCount} requests awaiting manager review`
                          : 'Application submitted · Awaiting HR approval'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="dropdown-empty">
                    <p>All caught up! No unread notifications.</p>
                  </div>
                )}
                <div className="notification-item">
                  <div className="notif-dot neutral" />
                  <div>
                    <p className="notif-title">Timesheet Synced</p>
                    <p className="notif-time">Shift hours recalculated</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Popover (Clean, Focused, No Demo Switcher) */}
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
              <span className="user-name">{personName.split(' ')[0]}</span>
              <span className={`role-pill ${isHrAdmin ? 'admin' : 'emp'}`}>
                {roleTitle}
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
                  <strong className="profile-name truncate">{personName}</strong>
                  <span className="profile-email truncate">{userEmail}</span>
                  <span className={`role-tag ${isHrAdmin ? 'admin' : 'emp'}`}>
                    {roleTitle}
                  </span>
                </div>
              </div>

              <div className="popover-divider" />

              <div className="profile-workspace-info px-4 py-2.5 bg-slate-50/80 rounded-lg mx-2 my-1 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 size={14} className="text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">Dayflow Inc.</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck size={10} /> Active
                </span>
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
