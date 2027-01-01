import React from 'react';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  GraduationCap,
  Download,
  X,
} from 'lucide-react';

export default function Sidebar({
  activeView,
  onNavigate,
  totalStudents,
  uniqueCourses = 0,
  recentStudents = 0,
  isOpen,
  onClose,
  onExportCSV,
}) {
  const recentPercent =
    totalStudents > 0 ? Math.round((recentStudents / totalStudents) * 100) : 0;

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'register',
      label: 'Register Student',
      icon: UserPlus,
      badge: null,
    },
    {
      id: 'students',
      label: 'Student List',
      icon: Users,
      badge: totalStudents,
    },
  ];

  const handleNavClick = (viewId) => {
    onNavigate(viewId);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div className="sidebar-brand">
          <div className="brand-icon" aria-hidden="true">
            <GraduationCap size={22} />
          </div>
          <div className="brand-text">
            <div className="brand-title">STUDENT MANAGEMENT</div>
            <div className="brand-subtitle">Academic System Portal</div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge !== null && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-overview">
          <div className="overview-header">
            <span>Enrollment Pulse</span>
            <span className="live-indicator">
              <span className="live-dot" />
              MySQL
            </span>
          </div>

          <div className="overview-stats">
            <div>
              <div className="overview-stat-val">{totalStudents}</div>
              <div className="overview-stat-label">Registered</div>
            </div>
            <div>
              <div className="overview-stat-val">{uniqueCourses}</div>
              <div className="overview-stat-label">Courses</div>
            </div>
          </div>

          <div className="overview-progress-track">
            <div
              className="overview-progress-fill"
              style={{ width: `${recentPercent}%` }}
            />
          </div>
          <div className="overview-caption">
            {recentPercent}% added in the last 7 days
          </div>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-action-btn"
            onClick={onExportCSV}
            disabled={totalStudents === 0}
            title="Download all student records as CSV"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </aside>
    </>
  );
}
