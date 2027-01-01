import React from 'react';
import {
  Eye,
  Pencil,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Mail,
  BookOpen,
  Calendar,
  Hash,
  SearchX,
  UserPlus,
  RotateCcw,
} from 'lucide-react';
import { getInitials, getCourseStyle, formatDate } from '../utils/studentUtils.js';

export default function StudentTable({
  students,
  totalStudents,
  isLoading = false,
  sortConfig,
  onSort,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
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

  if (isLoading) {
    return (
      <div className="card">
        <div className="empty-state">
          <h3 className="empty-title">Loading students...</h3>
          <p className="empty-desc">Fetching student records from the MySQL database.</p>
        </div>
      </div>
    );
  }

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
              ? 'Your MySQL student directory is currently empty. Add your first student to get started.'
              : 'Try adjusting your search query or clearing your active course or age filters.'}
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
                  ID {renderSortIcon('id')}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'name' ? 'active' : ''}`}
                  onClick={() => onSort('name')}
                >
                  Name {renderSortIcon('name')}
                </button>
              </th>
              <th>Email</th>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'age' ? 'active' : ''}`}
                  onClick={() => onSort('age')}
                >
                  Age {renderSortIcon('age')}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'course' ? 'active' : ''}`}
                  onClick={() => onSort('course')}
                >
                  Course {renderSortIcon('course')}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className={`sort-btn ${sortConfig.key === 'created_at' ? 'active' : ''}`}
                  onClick={() => onSort('created_at')}
                >
                  Registered {renderSortIcon('created_at')}
                </button>
              </th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => {
              const courseStyle = getCourseStyle(student.course);

              return (
                <tr key={student.id}>
                  <td>
                    <span className="id-badge">#{student.id}</span>
                  </td>

                  <td>
                    <div className="student-identity">
                      <div
                        className="avatar-circle"
                        style={{
                          backgroundColor: courseStyle.bg,
                          color: courseStyle.text,
                          borderColor: courseStyle.border,
                        }}
                      >
                        {getInitials(student.name)}
                      </div>
                      <div>
                        <button
                          type="button"
                          className="student-name-btn"
                          onClick={() => onViewStudent(student)}
                        >
                          {student.name}
                        </button>
                        <div className="cell-sub">ID #{student.id}</div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <a className="cell-email" href={`mailto:${student.email}`}>
                      {student.email}
                    </a>
                  </td>

                  <td>
                    <span className="cell-phone">{student.age} yrs</span>
                  </td>

                  <td>
                    <span
                      className="dept-pill"
                      style={{
                        backgroundColor: courseStyle.bg,
                        color: courseStyle.text,
                        borderColor: courseStyle.border,
                      }}
                    >
                      {student.course}
                    </span>
                  </td>

                  <td>
                    <div className="cell-course">{formatDate(student.created_at)}</div>
                  </td>

                  <td>
                    <div className="actions-group">
                      <button
                        type="button"
                        className="icon-btn view"
                        onClick={() => onViewStudent(student)}
                        title="View student profile"
                        aria-label={`View ${student.name}`}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn edit"
                        onClick={() => onEditStudent(student)}
                        title="Edit student"
                        aria-label={`Edit ${student.name}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn delete"
                        onClick={() => onDeleteStudent(student)}
                        title="Delete student"
                        aria-label={`Delete ${student.name}`}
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
          const courseStyle = getCourseStyle(student.course);

          return (
            <div key={student.id} className="mobile-student-card">
              <div className="mobile-card-top">
                <div className="student-identity">
                  <div
                    className="avatar-circle"
                    style={{
                      backgroundColor: courseStyle.bg,
                      color: courseStyle.text,
                      borderColor: courseStyle.border,
                    }}
                  >
                    {getInitials(student.name)}
                  </div>
                  <div>
                    <button
                      type="button"
                      className="student-name-btn"
                      onClick={() => onViewStudent(student)}
                    >
                      {student.name}
                    </button>
                    <div style={{ marginTop: 3 }}>
                      <span className="id-badge">#{student.id}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mobile-card-fields">
                <div className="mobile-field-row">
                  <Mail size={14} color="var(--blue-600)" />
                  <a href={`mailto:${student.email}`} className="cell-email">
                    {student.email}
                  </a>
                </div>
                <div className="mobile-field-row">
                  <Hash size={14} color="var(--text-muted)" />
                  <span className="cell-phone">Age: {student.age}</span>
                </div>
                <div className="mobile-field-row">
                  <BookOpen size={14} color="var(--text-muted)" />
                  <span>{student.course}</span>
                </div>
                <div className="mobile-field-row">
                  <Calendar size={14} color="var(--text-muted)" />
                  <span>Registered {formatDate(student.created_at)}</span>
                </div>
              </div>

              <div className="mobile-card-actions">
                <span
                  className="dept-pill"
                  style={{
                    backgroundColor: courseStyle.bg,
                    color: courseStyle.text,
                    borderColor: courseStyle.border,
                  }}
                >
                  {student.course}
                </span>

                <div className="actions-group">
                  <button
                    type="button"
                    className="icon-btn view"
                    onClick={() => onViewStudent(student)}
                    aria-label={`View ${student.name}`}
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn edit"
                    onClick={() => onEditStudent(student)}
                    aria-label={`Edit ${student.name}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn delete"
                    onClick={() => onDeleteStudent(student)}
                    aria-label={`Delete ${student.name}`}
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
