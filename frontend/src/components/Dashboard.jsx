import React from 'react';
import {
  Users,
  UserCheck,
  Building2,
  Clock,
  UserPlus,
  ArrowRight,
  Eye,
  Pencil,
  Trash2,
  Sparkles,
} from 'lucide-react';
import StatisticsCard from './StatisticsCard.jsx';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../data/constants.js';
import {
  getInitials,
  getDepartmentStyle,
  formatRelativeDate,
} from '../utils/studentUtils.js';

export default function Dashboard({
  students,
  onNavigate,
  onFilterByDepartment,
  onFilterByYear,
  onFilterByStatus,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
}) {
  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.status === 'Active').length;
  const activeRate =
    totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0;

  const uniqueDepartments = new Set(students.map((s) => s.department)).size;

  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentWeekCount = students.filter(
    (s) => new Date(s.createdAt).getTime() >= sevenDaysAgo
  ).length;

  const recentStudents = [...students]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const deptCounts = DEPARTMENTS.map((dept) => {
    const count = students.filter((s) => s.department === dept).length;
    const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
    return { name: dept, count, pct, style: getDepartmentStyle(dept) };
  }).sort((a, b) => b.count - a.count);

  const yearCounts = YEARS_OF_STUDY.map((yr, idx) => ({
    label: yr,
    short: idx < 4 ? `Y${idx + 1}` : 'GR',
    count: students.filter((s) => s.yearOfStudy === yr).length,
  }));

  return (
    <div className="page-enter">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={13} />
            <span>Academic Command Center</span>
          </div>
          <h2 className="hero-title">Welcome to Student Management System</h2>
          <p className="hero-description">
            Register incoming students, monitor enrollment status across departments, and
            manage academic records effortlessly with instant browser persistence.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-hero-light"
            onClick={() => onNavigate('register')}
          >
            <UserPlus size={16} />
            <span>Register Student</span>
          </button>
          <button
            type="button"
            className="btn btn-hero-glass"
            onClick={() => onFilterByStatus('All')}
          >
            <span>View Directory</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Statistics KPI Cards */}
      <section className="stats-grid" aria-label="Key Statistics">
        <StatisticsCard
          title="Total Registered"
          value={totalStudents}
          subtitle="All student profiles saved locally"
          icon={Users}
          trend="All Time"
          trendType="neutral"
          accent="blue"
          onClick={() => onFilterByStatus('All')}
        />
        <StatisticsCard
          title="Active Students"
          value={activeStudents}
          subtitle={`${totalStudents - activeStudents} currently inactive`}
          icon={UserCheck}
          trend={`${activeRate}% Active`}
          trendType="positive"
          accent="emerald"
          onClick={() => onFilterByStatus('Active')}
        />
        <StatisticsCard
          title="Departments"
          value={uniqueDepartments}
          subtitle={`Out of ${DEPARTMENTS.length} academic faculties`}
          icon={Building2}
          trend="Programs"
          trendType="neutral"
          accent="navy"
          onClick={() => onNavigate('students')}
        />
        <StatisticsCard
          title="Recently Added"
          value={recentWeekCount}
          subtitle="Enrolled in the last 7 days"
          icon={Clock}
          trend={recentWeekCount > 0 ? `+${recentWeekCount} New` : 'No new'}
          trendType={recentWeekCount > 0 ? 'positive' : 'neutral'}
          accent="indigo"
          onClick={() => onNavigate('register')}
        />
      </section>

      {/* Breakdown Analytics Row */}
      <section className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Enrollment by Department</h3>
              <p className="card-subtitle">Click a department to filter the student list</p>
            </div>
          </div>
          <div className="card-body">
            <div className="dept-bars-list">
              {deptCounts.map((dept) => (
                <button
                  key={dept.name}
                  type="button"
                  className="dept-bar-item"
                  onClick={() => onFilterByDepartment(dept.name)}
                >
                  <div className="dept-bar-meta">
                    <span className="dept-bar-name">
                      <span
                        className="dept-dot"
                        style={{ backgroundColor: dept.style.bar }}
                      />
                      {dept.name}
                    </span>
                    <span className="dept-bar-count">
                      {dept.count} ({dept.pct}%)
                    </span>
                  </div>
                  <div className="dept-bar-track">
                    <div
                      className="dept-bar-fill"
                      style={{
                        width: `${dept.pct}%`,
                        backgroundColor: dept.style.bar,
                      }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Year of Study</h3>
              <p className="card-subtitle">Distribution across academic cohorts</p>
            </div>
          </div>
          <div className="card-body">
            <div className="year-grid">
              {yearCounts.map((yr) => (
                <button
                  key={yr.label}
                  type="button"
                  className="year-tile"
                  onClick={() => onFilterByYear(yr.label)}
                >
                  <div className="year-tile-left">
                    <span className="year-index">{yr.short}</span>
                    <div>
                      <div className="year-name">{yr.label}</div>
                      <div className="year-sub">
                        {yr.count === 1 ? '1 student enrolled' : `${yr.count} students enrolled`}
                      </div>
                    </div>
                  </div>
                  <span className="year-count-badge">{yr.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recently Added Students */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recently Added Students</h3>
            <p className="card-subtitle">Latest registrations in the system</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onFilterByStatus('All')}
          >
            <span>View All ({totalStudents})</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {recentStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Users size={26} />
            </div>
            <h4 className="empty-title">No students registered yet</h4>
            <p className="empty-desc">
              Start building your student directory by registering your first student profile.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('register')}
            >
              <UserPlus size={16} />
              <span>Register First Student</span>
            </button>
          </div>
        ) : (
          <div className="recent-list">
            {recentStudents.map((student) => {
              const deptStyle = getDepartmentStyle(student.department);
              return (
                <div key={student.id} className="recent-item">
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
                    <div style={{ minWidth: 0 }}>
                      <button
                        type="button"
                        className="student-name-btn"
                        onClick={() => onViewStudent(student)}
                      >
                        {student.fullName}
                      </button>
                      <div className="student-meta-line">
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                          {student.id}
                        </span>
                        <span>•</span>
                        <span>{student.course}</span>
                      </div>
                    </div>
                  </div>

                  <div className="recent-right">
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

                    <span className="recent-time">{formatRelativeDate(student.createdAt)}</span>

                    <div className="actions-group">
                      <button
                        type="button"
                        className="icon-btn view"
                        onClick={() => onViewStudent(student)}
                        title="View student details"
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
