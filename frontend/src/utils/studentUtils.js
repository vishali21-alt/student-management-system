import { COURSE_PALETTE } from '../data/constants.js';

/**
 * Validates required student fields matching the MySQL students schema
 * and backend API contract (name, email, age, course).
 */
export function validateStudent(formData, existingStudents = [], editingId = null) {
  const errors = {};

  const name = (formData.name || '').trim();
  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  const email = (formData.email || '').trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 150) {
    errors.email = 'Email must be 150 characters or fewer.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  } else {
    const duplicate = existingStudents.some(
      (s) => String(s.email || '').trim().toLowerCase() === email && s.id !== editingId
    );
    if (duplicate) {
      errors.email = 'A student with this email address already exists.';
    }
  }

  const rawAge = formData.age;
  if (rawAge === '' || rawAge === null || rawAge === undefined) {
    errors.age = 'Age is required.';
  } else {
    const parsedAge = Number(rawAge);
    if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
      errors.age = 'Age must be a positive whole number.';
    } else if (parsedAge > 120) {
      errors.age = 'Please enter a realistic age.';
    }
  }

  const course = (formData.course || '').trim();
  if (!course) {
    errors.course = 'Course is required.';
  } else if (course.length > 100) {
    errors.course = 'Course must be 100 characters or fewer.';
  }

  return errors;
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function getCourseStyle(course = '') {
  const key = String(course).trim().toLowerCase();
  if (!key) {
    return COURSE_PALETTE[COURSE_PALETTE.length - 1];
  }
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 100000;
  }
  return COURSE_PALETTE[hash % COURSE_PALETTE.length];
}

export function getAgeGroup(age) {
  const n = Number(age);
  if (!Number.isFinite(n) || n <= 0) return 'Unknown';
  if (n < 18) return 'Under 18';
  if (n <= 20) return '18–20 yrs';
  if (n <= 23) return '21–23 yrs';
  if (n <= 26) return '24–26 yrs';
  return '27+ yrs';
}

export function exportStudentsToCSV(students) {
  const headers = ['ID', 'Name', 'Email', 'Age', 'Course', 'Registered At'];

  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = students.map((s) =>
    [s.id, s.name, s.email, s.age, s.course, formatDate(s.created_at)]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `students-export-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
