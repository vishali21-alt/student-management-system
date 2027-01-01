import React from 'react';
import {
  Eye,
  Pencil,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Mail,
  Phone,
  BookOpen,
  SearchX,
  UserPlus,
  RotateCcw,
} from 'lucide-react';
import { getInitials, getDepartmentStyle } from '../utils/studentUtils.js';

export default function StudentTable({
  students,
  totalStudents,
  sortConfig,
  onSort,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
  onToggleStatus,
  onResetFilters,
  onRegisterClick,
}) {
  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={12} opacity={0.45} />;
    return sortConfig.direction === 'asc' ? (
      <ArrowUp size={12} />
    ) : (
      <ArrowDown size={12} />
    );
  };

  if (students.length === 0) {
    const isCompletelyEmpty = totalStudents === 0;
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-icon">
            {isCompletelyEmpty ? <UserPlus size={26} /> : <SearchX size={26} />}
          </div>
          <h3 className="empty-title">
            {isCompletelyEmpty ? 'No Students Registered' : 'No Matching Records Found'}
          </h3>
          <p className="empty-desc">
            {isCompletelyEmpty
              ? 'Your student directory is currently empty. Add your first student to get started.'
              : 'Try adjusting your search query or clearing your active department, year, or status filters.'}
          </p>
          {isCompletelyEmpty ? (
            <button type="button" className="btn btn-primary" onClick={onRegisterClick}>
              <UserPlus size={15} />
              <span>Register Student</span>
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
              <RotateCcw size={15} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Desktop & Tablet Table */}
      <div className="table-container">
        <table className="student-table">
          <thead>
            <tr>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'id' ? 'active' : ''}`}
                  onClick={() => onSort('id')}
                >
                  Student ID {renderSortIcon('id')}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'fullName' ? 'active' : ''}`}
                  onClick={() => onSort('fullName')}
                >
                  Name {renderSortIcon('fullName')}
                </button>
              </th>
              <th>Email</th>
              <th>Phone</th>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'department' ? 'active' : ''}`}
                  onClick={() => onSort('department')}
                >
                  Department {renderSortIcon('department')}
                </button>
              </th>
              <th>Course</th>
              <th>Status</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => {
              const deptStyle = getDepartmentStyle(student.department);
              const isActive = student.status === 'Active';

              return (
                <tr key={student.id}>
                  <td>
                    <span className="id-badge">{student.id}</span>
                  </td>

                  <td>
                    <div className="student-identity">
                      <div
                        className="avatar-circle"
                        style={{
                          backgroundColor: deptStyle.bg,
                          color: deptStyle.text,
                          borderColor: deptStyle.border,
                        }}
                      >
                        {getInitials(student.fullName)}
                      </div>
                      <div>
                        <button
                          type="button"
                          className="student-name-btn"
                          onClick={() => onViewStudent(student)}
                        >
                          {student.fullName}
                        </button>
                        <div className="cell-sub">{student.yearOfStudy}</div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <a className="cell-email" href={`mailto:${student.email}`}>
                      {student.email}
                    </a>
                  </td>

                  <td>
                    <span className="cell-phone">{student.phone}</span>
                  </td>

                  <td>
                    <span
                      className="dept-pill"
                      style={{
                        backgroundColor: deptStyle.bg,
                        color: deptStyle.text,
                        borderColor: deptStyle.border,
                      }}
                    >
                      {student.department}
                    </span>
                  </td>

                  <td>
                    <div className="cell-course">{student.course}</div>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={`status-pill ${isActive ? 'active' : 'inactive'}`}
                      onClick={() => onToggleStatus(student.id)}
                      title="Click to toggle Active / Inactive status"
                    >
                      <span className="status-dot" />
                      {student.status}
                    </button>
                  </td>

                  <td>
                    <div className="actions-group">
                      <button
                        type="button"
                        className="icon-btn view"
                        onClick={() => onViewStudent(student)}
                        title="View student profile"
                        aria-label={`View ${student.fullName}`}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn edit"
                        onClick={() => onEditStudent(student)}
                        title="Edit student"
                        aria-label={`Edit ${student.fullName}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn delete"
                        onClick={() => onDeleteStudent(student)}
                        title="Delete student"
                        aria-label={`Delete ${student.fullName}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Responsive Card View */}
      <div className="mobile-student-cards">
        {students.map((student) => {
          const deptStyle = getDepartmentStyle(student.department);
          const isActive = student.status === 'Active';

          return (
            <div key={student.id} className="mobile-student-card">
              <div className="mobile-card-top">
                <div className="student-identity">
                  <div
                    className="avatar-circle"
                    style={{
                      backgroundColor: deptStyle.bg,
                      color: deptStyle.text,
                      borderColor: deptStyle.border,
                    }}
                  >
                    {getInitials(student.fullName)}
                  </div>
                  <div>
                    <button
                      type="button"
                      className="student-name-btn"
                      onClick={() => onViewStudent(student)}
                    >
                      {student.fullName}
                    </button>
                    <div style={{ marginTop: 3 }}>
                      <span className="id-badge">{student.id}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`status-pill ${isActive ? 'active' : 'inactive'}`}
                  onClick={() => onToggleStatus(student.id)}
                >
                  <span className="status-dot" />
                  {student.status}
                </button>
              </div>

              <div className="mobile-card-fields">
                <div className="mobile-field-row">
                  <Mail size={14} color="var(--blue-600)" />
                  <a href={`mailto:${student.email}`} className="cell-email">
                    {student.email}
                  </a>
                </div>
                <div className="mobile-field-row">
                  <Phone size={14} color="var(--text-muted)" />
                  <span className="cell-phone">{student.phone}</span>
                </div>
                <div className="mobile-field-row">
                  <BookOpen size={14} color="var(--text-muted)" />
                  <span>
                    {student.course} • {student.yearOfStudy}
                  </span>
                </div>
              </div>

              <div className="mobile-card-actions">
                <span
                  className="dept-pill"
                  style={{
                    backgroundColor: deptStyle.bg,
                    color: deptStyle.text,
                    borderColor: deptStyle.border,
                  }}
                >
                  {student.department}
                </span>

                <div className="actions-group">
                  <button
                    type="button"
                    className="icon-btn view"
                    onClick={() => onViewStudent(student)}
                    aria-label={`View ${student.fullName}`}
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn edit"
                    onClick={() => onEditStudent(student)}
                    aria-label={`Edit ${student.fullName}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn delete"
                    onClick={() => onDeleteStudent(student)}
                    aria-label={`Delete ${student.fullName}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
