import React from 'react';
import {
  Users,
  BookOpen,
  Calendar,
  Clock,
  UserPlus,
  ArrowRight,
  Eye,
  Pencil,
  Trash2,
  Sparkles,
} from 'lucide-react';
import StatisticsCard from './StatisticsCard.jsx';
import {
  getInitials,
  getCourseStyle,
  getAgeGroup,
  formatRelativeDate,
} from '../utils/studentUtils.js';

const AGE_GROUP_META = [
  { label: 'Under 18', short: '<18' },
  { label: '18–20 yrs', short: '18+' },
  { label: '21–23 yrs', short: '21+' },
  { label: '24–26 yrs', short: '24+' },
  { label: '27+ yrs', short: '27+' },
];

export default function Dashboard({
  students,
  isLoading = false,
  onNavigate,
  onFilterByCourse,
  onFilterByAgeGroup,
  onViewAllStudents,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
}) {
  const totalStudents = students.length;

  const uniqueCourseMap = new Map();
  students.forEach((s) => {
    const course = String(s.course || '').trim() || 'Unspecified';
    uniqueCourseMap.set(course, (uniqueCourseMap.get(course) || 0) + 1);
  });

  const uniqueCourses = uniqueCourseMap.size;

  const ages = students
    .map((s) => Number(s.age))
    .filter((n) => Number.isFinite(n) && n > 0);
  const averageAge =
    ages.length > 0
      ? (ages.reduce((sum, n) => sum + n, 0) / ages.length).toFixed(1)
      : '—';

  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentWeekCount = students.filter(
    (s) => new Date(s.created_at).getTime() >= sevenDaysAgo
  ).length;

  const recentStudents = [...students]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const courseCounts = Array.from(uniqueCourseMap.entries())
    .map(([name, count]) => ({
      name,
      count,
      pct: totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0,
      style: getCourseStyle(name),
    }))
    .sort((a, b) => b.count - a.count);

  const ageGroupCounts = AGE_GROUP_META.map((item) => ({
    ...item,
    count: students.filter((s) => getAgeGroup(s.age) === item.label).length,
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
            Register students, track enrollment across courses, and manage academic records
            stored securely in your MySQL database.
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
            onClick={onViewAllStudents}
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
          value={isLoading ? '—' : totalStudents}
          subtitle="Live student records in MySQL"
          icon={Users}
          trend="Database"
          trendType="neutral"
          accent="blue"
          onClick={onViewAllStudents}
        />
        <StatisticsCard
          title="Courses Offered"
          value={isLoading ? '—' : uniqueCourses}
          subtitle="Distinct courses currently enrolled"
          icon={BookOpen}
          trend="Active"
          trendType="positive"
          accent="emerald"
          onClick={onViewAllStudents}
        />
        <StatisticsCard
          title="Average Age"
          value={isLoading ? '—' : averageAge}
          subtitle={
            ages.length > 0
              ? `Range: ${Math.min(...ages)}–${Math.max(...ages)} years`
              : 'No age data yet'
          }
          icon={Calendar}
          trend="Cohort"
          trendType="neutral"
          accent="navy"
          onClick={onViewAllStudents}
        />
        <StatisticsCard
          title="Recently Added"
          value={isLoading ? '—' : recentWeekCount}
          subtitle="Registered in the last 7 days"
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
              <h3 className="card-title">Enrollment by Course</h3>
              <p className="card-subtitle">Click a course to filter the student directory</p>
            </div>
          </div>
          <div className="card-body">
            {courseCounts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
                {isLoading ? 'Loading course breakdown...' : 'No courses recorded yet.'}
              </p>
            ) : (
              <div className="dept-bars-list">
                {courseCounts.map((course) => (
                  <button
                    key={course.name}
                    type="button"
                    className="dept-bar-item"
                    onClick={() => onFilterByCourse(course.name)}
                  >
                    <div className="dept-bar-meta">
                      <span className="dept-bar-name">
                        <span
                          className="dept-dot"
                          style={{ backgroundColor: course.style.bar }}
                        />
                        {course.name}
                      </span>
                      <span className="dept-bar-count">
                        {course.count} ({course.pct}%)
                      </span>
                    </div>
                    <div className="dept-bar-track">
                      <div
                        className="dept-bar-fill"
                        style={{
                          width: `${course.pct}%`,
                          backgroundColor: course.style.bar,
                        }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Age Distribution</h3>
              <p className="card-subtitle">Click a group to filter matching students</p>
            </div>
          </div>
          <div className="card-body">
            <div className="year-grid">
              {ageGroupCounts.map((group) => (
                <button
                  key={group.label}
                  type="button"
                  className="year-tile"
                  onClick={() => onFilterByAgeGroup(group.label)}
                >
                  <div className="year-tile-left">
                    <span className="year-index">{group.short}</span>
                    <div>
                      <div className="year-name">{group.label}</div>
                      <div className="year-sub">
                        {group.count === 1
                          ? '1 student enrolled'
                          : `${group.count} students enrolled`}
                      </div>
                    </div>
                  </div>
                  <span className="year-count-badge">{group.count}</span>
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
            <p className="card-subtitle">Latest registrations from MySQL</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onViewAllStudents}
          >
            <span>View All ({totalStudents})</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {isLoading ? (
          <div className="empty-state">
            <h4 className="empty-title">Loading students...</h4>
            <p className="empty-desc">Connecting to the Express API and MySQL database.</p>
          </div>
        ) : recentStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Users size={26} />
            </div>
            <h4 className="empty-title">No students registered yet</h4>
            <p className="empty-desc">
              Start building your MySQL student directory by registering your first student.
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
              const courseStyle = getCourseStyle(student.course);
              return (
                <div key={student.id} className="recent-item">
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
                    <div style={{ minWidth: 0 }}>
                      <button
                        type="button"
                        className="student-name-btn"
                        onClick={() => onViewStudent(student)}
                      >
                        {student.name}
                      </button>
                      <div className="student-meta-line">
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                          #{student.id}
                        </span>
                        <span>•</span>
                        <span>{student.email}</span>
                        <span>•</span>
                        <span>Age {student.age}</span>
                      </div>
                    </div>
                  </div>

                  <div className="recent-right">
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

                    <span className="recent-time">{formatRelativeDate(student.created_at)}</span>

                    <div className="actions-group">
                      <button
                        type="button"
                        className="icon-btn view"
                        onClick={() => onViewStudent(student)}
                        title="View student details"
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
