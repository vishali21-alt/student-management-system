import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UserPlus, Download } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import StudentForm from './components/StudentForm.jsx';
import SearchBar from './components/SearchBar.jsx';
import StudentTable from './components/StudentTable.jsx';
import ConfirmationModal from './components/ConfirmationModal.jsx';
import StudentDetailModal from './components/StudentDetailModal.jsx';
import Toast from './components/Toast.jsx';
import { STORAGE_KEY, INITIAL_STUDENTS } from './data/constants.js';
import { exportStudentsToCSV } from './utils/studentUtils.js';

function loadInitialStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed records if storage is corrupted or unavailable
  }
  return INITIAL_STUDENTS;
}

export default function App() {
  const [students, setStudents] = useState(loadInitialStudents);
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });

  const [toast, setToast] = useState(null);

  // Persist students to LocalStorage whenever records change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [students]);

  const showToast = useCallback((type, title, message = '') => {
    setToast({ type, title, message, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const activeStudentsCount = useMemo(
    () => students.filter((s) => s.status === 'Active').length,
    [students]
  );

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = students.filter((s) => {
      if (departmentFilter !== 'All' && s.department !== departmentFilter) {
        return false;
      }
      if (yearFilter !== 'All' && s.yearOfStudy !== yearFilter) {
        return false;
      }
      if (statusFilter !== 'All' && s.status !== statusFilter) {
        return false;
      }
      if (query) {
        const hay = `${s.id} ${s.fullName} ${s.email}`.toLowerCase();
        return hay.includes(query);
      }
      return true;
    });

    return matches.sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA = a[key] ?? '';
      let valB = b[key] ?? '';

      if (key === 'createdAt') {
        valA = new Date(valA).getTime() || 0;
        valB = new Date(valB).getTime() || 0;
        return direction === 'asc' ? valA - valB : valB - valA;
      }

      const comp = String(valA).localeCompare(String(valB), undefined, {
        sensitivity: 'base',
      });
      return direction === 'asc' ? comp : -comp;
    });
  }, [students, searchQuery, departmentFilter, yearFilter, statusFilter, sortConfig]);

  const resetFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('All');
    setYearFilter('All');
    setStatusFilter('All');
  };

  const handleNavigate = (view) => {
    if (view !== 'register') {
      setEditingStudent(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickRegister = () => {
    setEditingStudent(null);
    setActiveView('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitStudent = (studentData, isEditing) => {
    if (isEditing) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentData.id
            ? { ...studentData, createdAt: s.createdAt, updatedAt: new Date().toISOString() }
            : s
        )
      );
      setEditingStudent(null);
      setActiveView('students');
      showToast(
        'success',
        'Student Updated',
        `${studentData.fullName} (${studentData.id}) has been updated successfully.`
      );
    } else {
      const newRecord = {
        ...studentData,
        createdAt: new Date().toISOString(),
      };
      setStudents((prev) => [newRecord, ...prev]);
      setActiveView('students');
      resetFilters();
      showToast(
        'success',
        'Student Registered',
        `${newRecord.fullName} was assigned ID ${newRecord.id}.`
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartEdit = (student) => {
    setEditingStudent(student);
    setActiveView('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
    setActiveView('students');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setStudents((prev) => prev.filter((s) => s.id !== removed.id));
    if (editingStudent && editingStudent.id === removed.id) {
      setEditingStudent(null);
    }
    setDeleteTarget(null);
    showToast(
      'info',
      'Student Deleted',
      `${removed.fullName} (${removed.id}) has been removed.`
    );
  };

  const handleToggleStatus = (studentId) => {
    let nextStatus = 'Active';
    let targetName = '';
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          nextStatus = s.status === 'Active' ? 'Inactive' : 'Active';
          targetName = s.fullName;
          return { ...s, status: nextStatus };
        }
        return s;
      })
    );
    if (targetName) {
      showToast(
        'info',
        'Status Updated',
        `${targetName} is now marked as ${nextStatus}.`
      );
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const handleFilterByDepartment = (dept) => {
    resetFilters();
    setDepartmentFilter(dept);
    setActiveView('students');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterByYear = (year) => {
    resetFilters();
    setYearFilter(year);
    setActiveView('students');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterByStatus = (status) => {
    resetFilters();
    setStatusFilter(status);
    setActiveView('students');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportCSV = () => {
    if (students.length === 0) return;
    exportStudentsToCSV(students);
    showToast(
      'success',
      'Export Ready',
      `Downloaded ${students.length} student records as CSV.`
    );
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        totalStudents={students.length}
        activeStudents={activeStudentsCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onExportCSV={handleExportCSV}
      />

      <div className="app-main">
        <Navbar
          activeView={activeView}
          isEditing={Boolean(editingStudent)}
          totalStudents={students.length}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickRegister={handleQuickRegister}
          onGoToStudents={() => handleNavigate('students')}
        />

        <main className="app-content">
          {activeView === 'dashboard' && (
            <Dashboard
              students={students}
              onNavigate={handleNavigate}
              onFilterByDepartment={handleFilterByDepartment}
              onFilterByYear={handleFilterByYear}
              onFilterByStatus={handleFilterByStatus}
              onViewStudent={setDetailTarget}
              onEditStudent={handleStartEdit}
              onDeleteStudent={setDeleteTarget}
            />
          )}

          {activeView === 'register' && (
            <StudentForm
              students={students}
              editingStudent={editingStudent}
              onSubmitStudent={handleSubmitStudent}
              onCancelEdit={handleCancelEdit}
              onNotifyError={(msg) => showToast('error', 'Validation Failed', msg)}
            />
          )}

          {activeView === 'students' && (
            <div className="page-enter">
              <div className="page-header">
                <div>
                  <h2 className="page-heading">Student Directory</h2>
                  <p className="page-subheading">
                    Search, sort, inspect, edit, or delete registered student profiles.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleExportCSV}
                    disabled={students.length === 0}
                  >
                    <Download size={15} />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleQuickRegister}
                  >
                    <UserPlus size={15} />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              <SearchBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                departmentFilter={departmentFilter}
                onDepartmentChange={setDepartmentFilter}
                yearFilter={yearFilter}
                onYearChange={setYearFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                resultCount={filteredStudents.length}
                totalCount={students.length}
                onResetFilters={resetFilters}
              />

              <StudentTable
                students={filteredStudents}
                totalStudents={students.length}
                sortConfig={sortConfig}
                onSort={handleSort}
                onViewStudent={setDetailTarget}
                onEditStudent={handleStartEdit}
                onDeleteStudent={setDeleteTarget}
                onToggleStatus={handleToggleStatus}
                onResetFilters={resetFilters}
                onRegisterClick={handleQuickRegister}
              />
            </div>
          )}
        </main>

        <footer className="app-footer">
          <span>
            <strong>STUDENT MANAGEMENT SYSTEM</strong> • Built with React &amp; Vite
          </span>
          <span>Data persists automatically in browser LocalStorage</span>
        </footer>
      </div>

      <StudentDetailModal
        student={detailTarget}
        onClose={() => setDetailTarget(null)}
        onEdit={handleStartEdit}
        onDelete={setDeleteTarget}
      />

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message="Are you sure you want to permanently remove this student record from the system? This action cannot be undone."
        confirmLabel="Delete Student"
        student={deleteTarget}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
