import React from 'react';
import { Search, X, RotateCcw } from 'lucide-react';

const AGE_GROUPS = [
  'Under 18',
  '18–20 yrs',
  '21–23 yrs',
  '24–26 yrs',
  '27+ yrs',
];

export default function SearchBar({
  searchQuery,
  onSearchChange,
  courseFilter,
  onCourseChange,
  ageGroupFilter,
  onAgeGroupChange,
  courses = [],
  resultCount,
  totalCount,
  onResetFilters,
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    courseFilter !== 'All' ||
    ageGroupFilter !== 'All';

  return (
    <div className="card toolbar-card">
      <div className="search-bar-wrapper">
        <div className="search-input-group">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, ID, email, or course..."
            aria-label="Search students by name, ID, email, or course"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <select
          className="filter-select"
          value={courseFilter}
          onChange={(e) => onCourseChange(e.target.value)}
          aria-label="Filter by course"
        >
          <option value="All">All Courses</option>
          {courses.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={ageGroupFilter}
          onChange={(e) => onAgeGroupChange(e.target.value)}
          aria-label="Filter by age group"
        >
          <option value="All">All Ages</option>
          {AGE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
      </div>

      <div className="search-results-meta">
        <span>
          Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>{' '}
          {totalCount === 1 ? 'student' : 'students'}
          {searchQuery.trim() && (
            <>
              {' '}matching &ldquo;<strong>{searchQuery.trim()}</strong>&rdquo;
            </>
          )}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onResetFilters}
          >
            <RotateCcw size={13} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
