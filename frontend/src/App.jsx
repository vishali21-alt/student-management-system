import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UserPlus, Download, RefreshCw, AlertCircle } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import StudentForm from './components/StudentForm.jsx';
import SearchBar from './components/SearchBar.jsx';
import StudentTable from './components/StudentTable.jsx';
import ConfirmationModal from './components/ConfirmationModal.jsx';
import StudentDetailModal from './components/StudentDetailModal.jsx';
import Toast from './components/Toast.jsx';
import {
  fetchStudents,
  createStudentRecord,
  updateStudentRecord,
  deleteStudentRecord,
} from './services/api.js';
import { exportStudentsToCSV, getAgeGroup } from './utils/studentUtils.js';

export default function App() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [ageGroupFilter, setAgeGroupFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, title, message = '') => {
    setToast({ type, title, message, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const loadStudents = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setIsLoading(true);
      }
      setLoadError('');
      try {
        const records = await fetchStudents();
        setStudents(records);
      } catch (err) {
        const message =
          err.message || 'Unable to reach the backend API. Make sure the server is running.';
        setLoadError(message);
        showToast('error', 'Failed to Load Students', message);
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  // Initial load from GET /api/students
  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const availableCourses = useMemo(() => {
    const set = new Set();
    students.forEach((s) => {
      if (s.course && String(s.course).trim()) {
        set.add(String(s.course).trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const recentCount = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 86400000;
    return students.filter((s) => new Date(s.created_at).getTime() >= sevenDaysAgo).length;
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = students.filter((s) => {
      if (courseFilter !== 'All' && s.course !== courseFilter) {
        return false;
      }
      if (ageGroupFilter !== 'All' && getAgeGroup(s.age) !== ageGroupFilter) {
        return false;
      }
      if (query) {
        const idStr = String(s.id ?? '').toLowerCase();
        const nameStr = String(s.name ?? '').toLowerCase();
        const emailStr = String(s.email ?? '').toLowerCase();
        const courseStr = String(s.course ?? '').toLowerCase();

        return (
          idStr.includes(query) ||
          (idStr !== '' && `#${idStr}`.includes(query)) ||
          nameStr.includes(query) ||
          emailStr.includes(query) ||
          courseStr.includes(query)
        );
      }
      return true;
    });

    return matches.sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA = a[key] ?? '';
      let valB = b[key] ?? '';

      if (key === 'id' || key === 'age') {
        const numA = Number(valA) || 0;
        const numB = Number(valB) || 0;
        return direction === 'asc' ? numA - numB : numB - numA;
      }

      if (key === 'created_at') {
        const timeA = new Date(valA).getTime() || 0;
        const timeB = new Date(valB).getTime() || 0;
        return direction === 'asc' ? timeA - timeB : timeB - timeA;
      }

      const comp = String(valA).localeCompare(String(valB), undefined, {
        sensitivity: 'base',
      });
      return direction === 'asc' ? comp : -comp;
    });
  }, [students, searchQuery, courseFilter, ageGroupFilter, sortConfig]);

  const resetFilters = () => {
    setSearchQuery('');
    setCourseFilter('All');
    setAgeGroupFilter('All');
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

  // POST /api/students or PUT /api/students/:id
  const handleSubmitStudent = async (studentData, isEditing) => {
    setIsSubmitting(true);
    try {
      if (isEditing && editingStudent) {
        const response = await updateStudentRecord(editingStudent.id, studentData);
        await loadStudents({ silent: true });
        setEditingStudent(null);
        setActiveView('students');
        showToast(
          'success',
          'Student Updated',
          response?.message || `${studentData.name} (#${editingStudent.id}) has been updated.`
        );
      } else {
        const response = await createStudentRecord(studentData);
        const createdId = response?.data?.id;
        await loadStudents({ silent: true });
        setActiveView('students');
        resetFilters();
        showToast(
          'success',
          'Student Registered',
          createdId
            ? `${studentData.name} was assigned ID #${createdId}.`
            : response?.message || `${studentData.name} has been registered.`
        );
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(
        'error',
        isEditing ? 'Update Failed' : 'Registration Failed',
        err.message || 'An unexpected error occurred while saving the student record.'
      );
    } finally {
      setIsSubmitting(false);
    }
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

  // DELETE /api/students/:id
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setIsDeleting(true);
    try {
      const response = await deleteStudentRecord(removed.id);
      setStudents((prev) => prev.filter((s) => s.id !== removed.id));
      if (editingStudent && editingStudent.id === removed.id) {
        setEditingStudent(null);
      }
      setDeleteTarget(null);
      showToast(
        'info',
        'Student Deleted',
        response?.message || `${removed.name} (#${removed.id}) has been removed.`
      );
    } catch (err) {
      showToast(
        'error',
        'Delete Failed',
        err.message || 'Failed to delete the student record.'
      );
    } finally {
      setIsDeleting(false);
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

  const handleFilterByCourse = (course) => {
    resetFilters();
    setCourseFilter(course);
    setActiveView('students');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterByAgeGroup = (group) => {
    resetFilters();
    setAgeGroupFilter(group);
    setActiveView('students');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewAllStudents = () => {
    resetFilters();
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
        uniqueCourses={availableCourses.length}
        recentStudents={recentCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onExportCSV={handleExportCSV}
      />

      <div className="app-main">
        <Navbar
          activeView={activeView}
          isEditing={Boolean(editingStudent)}
          totalStudents={students.length}
          isLoading={isLoading}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickRegister={handleQuickRegister}
          onGoToStudents={() => handleNavigate('students')}
        />

        <main className="app-content">
          {loadError && !isLoading && (
            <div
              className="card"
              role="alert"
              style={{
                marginBottom: 20,
                padding: '14px 18px',
                borderColor: 'var(--danger-100, #FEE2E2)',
                background: 'var(--danger-50, #FEF2F2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--danger-600, #DC2626)' }}>
                <AlertCircle size={18} />
                <span style={{ fontSize: 13.5, fontWeight: 500 }}>{loadError}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadStudents()}
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {activeView === 'dashboard' && (
            <Dashboard
              students={students}
              isLoading={isLoading}
              onNavigate={handleNavigate}
              onFilterByCourse={handleFilterByCourse}
              onFilterByAgeGroup={handleFilterByAgeGroup}
              onViewAllStudents={handleViewAllStudents}
              onViewStudent={setDetailTarget}
              onEditStudent={handleStartEdit}
              onDeleteStudent={setDeleteTarget}
            />
          )}

          {activeView === 'register' && (
            <StudentForm
              students={students}
              editingStudent={editingStudent}
              isSubmitting={isSubmitting}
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
                    Search, sort, inspect, edit, or delete student records stored in MySQL.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => loadStudents()}
                    disabled={isLoading}
                    title="Refresh records from backend API"
                  >
                    <RefreshCw size={15} />
                    <span>Refresh</span>
                  </button>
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
                courseFilter={courseFilter}
                onCourseChange={setCourseFilter}
                ageGroupFilter={ageGroupFilter}
                onAgeGroupChange={setAgeGroupFilter}
                courses={availableCourses}
                resultCount={filteredStudents.length}
                totalCount={students.length}
                onResetFilters={resetFilters}
              />

              <StudentTable
                students={filteredStudents}
                totalStudents={students.length}
                isLoading={isLoading}
                sortConfig={sortConfig}
                onSort={handleSort}
                onViewStudent={setDetailTarget}
                onEditStudent={handleStartEdit}
                onDeleteStudent={setDeleteTarget}
                onResetFilters={resetFilters}
                onRegisterClick={handleQuickRegister}
              />
            </div>
          )}
        </main>

        <footer className="app-footer">
          <span>
            <strong>STUDENT MANAGEMENT SYSTEM</strong> • React, Vite, Express &amp; MySQL
          </span>
          <span>Connected to live MySQL database via REST API</span>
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
        message="Are you sure you want to permanently remove this student record from MySQL? This action cannot be undone."
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete Student'}
        isDeleting={isDeleting}
        student={deleteTarget}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
