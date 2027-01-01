import React from 'react';
import { Menu, UserPlus, Database, ChevronRight } from 'lucide-react';

const VIEW_META = {
  dashboard: { label: 'Overview', title: 'Dashboard' },
  register: { label: 'Admissions', title: 'Register Student' },
  students: { label: 'Directory', title: 'Student List' },
};

export default function Navbar({
  activeView,
  isEditing,
  totalStudents,
  isLoading = false,
  onOpenMobileMenu,
  onQuickRegister,
  onGoToStudents,
}) {
  const meta = VIEW_META[activeView] || VIEW_META.dashboard;
  const pageTitle = activeView === 'register' && isEditing ? 'Edit Student Record' : meta.title;

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <div className="navbar-breadcrumb">
            <span>Student Management System</span>
            <ChevronRight size={12} />
            <span>{meta.label}</span>
          </div>
          <h1 className="navbar-title">{pageTitle}</h1>
        </div>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="navbar-pill"
          onClick={onGoToStudents}
          title="View all student records stored in MySQL"
        >
          <Database size={13} />
          <span>
            {isLoading
              ? 'Loading...'
              : `${totalStudents} ${totalStudents === 1 ? 'Record' : 'Records'} in MySQL`}
          </span>
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm btn-register-nav"
          onClick={onQuickRegister}
        >
          <UserPlus size={15} />
          <span className="navbar-cta-text">Register Student</span>
        </button>

        <div className="navbar-avatar" title="Administrator Portal" aria-label="Admin">
          AD
        </div>
      </div>
    </header>
  );
}
