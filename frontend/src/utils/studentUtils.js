import { DEPARTMENT_COLORS } from '../data/constants.js';

/**
 * Generates a unique sequential Student ID in the format STU-YYYY-NNN.
 */
export function generateStudentId(students = []) {
  const year = new Date().getFullYear();
  const prefix = `STU-${year}-`;

  let maxNum = 0;
  for (const student of students) {
    if (typeof student.id === 'string' && student.id.startsWith(prefix)) {
      const numPart = parseInt(student.id.slice(prefix.length), 10);
      if (!Number.isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  }

  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Validates all required student registration fields, email/phone formats,
 * date of birth reasonableness, and duplicate email uniqueness.
 */
export function validateStudent(formData, existingStudents = [], editingId = null) {
  const errors = {};

  const fullName = (formData.fullName || '').trim();
  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  } else if (!/^[a-zA-Z\s.'-]+$/.test(fullName)) {
    errors.fullName = 'Name should contain only letters, spaces, hyphens, or apostrophes.';
  }

  const email = (formData.email || '').trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address (e.g. name@university.edu).';
  } else {
    const duplicate = existingStudents.some(
      (s) => s.email.trim().toLowerCase() === email && s.id !== editingId
    );
    if (duplicate) {
      errors.email = 'A student with this email address is already registered.';
    }
  }

  const phone = (formData.phone || '').trim();
  const digitsOnly = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (!/^[+\d\s().-]+$/.test(phone)) {
    errors.phone = 'Phone number contains invalid characters.';
  } else if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    errors.phone = 'Phone number must contain between 7 and 15 digits.';
  }

  if (!formData.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!formData.dob) {
    errors.dob = 'Date of birth is required.';
  } else {
    const dobDate = new Date(formData.dob);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(dobDate.getTime())) {
      errors.dob = 'Please enter a valid date of birth.';
    } else if (dobDate >= today) {
      errors.dob = 'Date of birth must be in the past.';
    } else {
      const age = (today - dobDate) / (365.25 * 24 * 60 * 60 * 1000);
      if (age < 13) {
        errors.dob = 'Student must be at least 13 years old.';
      } else if (age > 100) {
        errors.dob = 'Please enter a realistic date of birth.';
      }
    }
  }

  if (!formData.department) {
    errors.department = 'Please select a department.';
  }

  if (!formData.course) {
    errors.course = 'Please select a course.';
  }

  if (!formData.yearOfStudy) {
    errors.yearOfStudy = 'Please select the year of study.';
  }

  const address = (formData.address || '').trim();
  if (!address) {
    errors.address = 'Address is required.';
  } else if (address.length < 8) {
    errors.address = 'Please enter a complete address (at least 8 characters).';
  }

  return errors;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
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

export function getDepartmentStyle(department) {
  return (
    DEPARTMENT_COLORS[department] || {
      bg: '#F1F5F9',
      text: '#334155',
      border: '#CBD5E1',
      bar: '#64748B',
    }
  );
}

export function exportStudentsToCSV(students) {
  const headers = [
    'Student ID',
    'Full Name',
    'Email',
    'Phone',
    'Gender',
    'Date of Birth',
    'Department',
    'Course',
    'Year of Study',
    'Status',
    'Address',
    'Registered At',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = students.map((s) =>
    [
      s.id,
      s.fullName,
      s.email,
      s.phone,
      s.gender,
      s.dob,
      s.department,
      s.course,
      s.yearOfStudy,
      s.status,
      s.address,
      formatDate(s.createdAt),
    ]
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
