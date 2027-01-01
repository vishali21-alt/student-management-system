import React from 'react';
import { Search, X, RotateCcw } from 'lucide-react';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../data/constants.js';

export default function SearchBar({
  searchQuery,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  yearFilter,
  onYearChange,
  statusFilter,
  onStatusChange,
  resultCount,
  totalCount,
  onResetFilters,
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    departmentFilter !== 'All' ||
    yearFilter !== 'All' ||
    statusFilter !== 'All';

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
            placeholder="Search by student name, ID (STU-...), or email..."
            aria-label="Search students by name, ID, or email"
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
          value={departmentFilter}
          onChange={(e) => onDepartmentChange(e.target.value)}
          aria-label="Filter by department"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={yearFilter}
          onChange={(e) => onYearChange(e.target.value)}
          aria-label="Filter by year of study"
        >
          <option value="All">All Years</option>
          {YEARS_OF_STUDY.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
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
