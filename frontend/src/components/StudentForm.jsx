import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Save,
  UserPlus,
  X,
  ShieldCheck,
  PencilLine,
} from 'lucide-react';
import {
  DEPARTMENTS,
  DEPARTMENT_COURSES,
  YEARS_OF_STUDY,
  GENDER_OPTIONS,
} from '../data/constants.js';
import {
  generateStudentId,
  validateStudent,
  getInitials,
} from '../utils/studentUtils.js';

function createEmptyForm(studentId) {
  return {
    id: studentId,
    fullName: '',
    email: '',
    phone: '',
    gender: '',
    dob: '',
    department: '',
    course: '',
    yearOfStudy: '',
    status: 'Active',
    address: '',
  };
}

export default function StudentForm({
  students,
  editingStudent,
  onSubmitStudent,
  onCancelEdit,
  onNotifyError,
}) {
  const isEditing = Boolean(editingStudent);

  const [formData, setFormData] = useState(() =>
    editingStudent
      ? { ...editingStudent }
      : createEmptyForm(generateStudentId(students))
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setFormData({ ...editingStudent });
    } else {
      setFormData(createEmptyForm(generateStudentId(students)));
    }
    setErrors({});
    // Intentionally reset form when switching between create and edit targets
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingStudent]);

  useEffect(() => {
    if (!editingStudent) {
      const nextId = generateStudentId(students);
      setFormData((prev) => (prev.id === nextId ? prev : { ...prev, id: nextId }));
    }
  }, [students, editingStudent]);

  const availableCourses = formData.department
    ? DEPARTMENT_COURSES[formData.department] || []
    : [];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // Reset course when department changes so course matches faculty
      if (name === 'department' && value !== prev.department) {
        updated.course = '';
      }
      return updated;
    });

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (name === 'department' && errors.course) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.course;
        return next;
      });
    }
  };

  const handleReset = () => {
    if (isEditing) {
      setFormData({ ...editingStudent });
    } else {
      setFormData(createEmptyForm(generateStudentId(students)));
    }
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateStudent(
      formData,
      students,
      isEditing ? editingStudent.id : null
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const count = Object.keys(validationErrors).length;
      if (onNotifyError) {
        onNotifyError(
          `Please fix ${count} validation ${count === 1 ? 'error' : 'errors'} before submitting.`
        );
      }
      const firstKey = Object.keys(validationErrors)[0];
      const firstField = document.getElementById(`field-${firstKey}`);
      if (firstField) {
        firstField.focus();
      }
      return;
    }

    const cleaned = {
      ...formData,
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
    };

    onSubmitStudent(cleaned, isEditing);
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-heading">
            {isEditing ? 'Update Student Record' : 'New Student Registration'}
          </h2>
          <p className="page-subheading">
            {isEditing
              ? `Modifying details for ${editingStudent.fullName} (${editingStudent.id}).`
              : 'Fill out all required fields below to register a new student in the system.'}
          </p>
        </div>
      </div>

      {isEditing && (
        <div className="form-edit-banner">
          <div className="form-edit-banner-info">
            <PencilLine size={17} color="var(--blue-600)" />
            <span>
              Editing Mode — Student ID{' '}
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-700)' }}>
                {editingStudent.id}
              </span>{' '}
              is locked to preserve record identity.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancelEdit}
          >
            <X size={14} />
            <span>Cancel Edit</span>
          </button>
        </div>
      )}

      <div className="form-layout">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="card-body">
            {/* Section 1: Personal Info */}
            <div className="form-section-title">Personal Information</div>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="field-id">
                  Student ID
                </label>
                <input
                  id="field-id"
                  name="id"
                  type="text"
                  className="form-control readonly-id"
                  value={formData.id}
                  readOnly
                />
                <span className="form-hint">
                  {isEditing ? 'Existing unique ID' : 'Automatically generated'}
                </span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-status">
                  Enrollment Status
                </label>
                <select
                  id="field-status"
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <span className="form-hint">Counts toward active student total</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-fullName">
                  Full Name <span className="required-star">*</span>
                </label>
                <input
                  id="field-fullName"
                  name="fullName"
                  type="text"
                  className={`form-control ${errors.fullName ? 'error' : ''}`}
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Jordan Rivera"
                  aria-invalid={Boolean(errors.fullName)}
                />
                {errors.fullName && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-email">
                  Email Address <span className="required-star">*</span>
                </label>
                <input
                  id="field-email"
                  name="email"
                  type="email"
                  className={`form-control ${errors.email ? 'error' : ''}`}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. jordan.rivera@university.edu"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-phone">
                  Phone Number <span className="required-star">*</span>
                </label>
                <input
                  id="field-phone"
                  name="phone"
                  type="tel"
                  className={`form-control ${errors.phone ? 'error' : ''}`}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +1 (555) 123-4567"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-gender">
                  Gender <span className="required-star">*</span>
                </label>
                <select
                  id="field-gender"
                  name="gender"
                  className={`form-control ${errors.gender ? 'error' : ''}`}
                  value={formData.gender}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.gender)}
                >
                  <option value="">Select gender...</option>
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                {errors.gender && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.gender}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-dob">
                  Date of Birth <span className="required-star">*</span>
                </label>
                <input
                  id="field-dob"
                  name="dob"
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  className={`form-control ${errors.dob ? 'error' : ''}`}
                  value={formData.dob}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.dob)}
                />
                {errors.dob && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.dob}
                  </span>
                )}
              </div>
            </div>

            {/* Section 2: Academic Details */}
            <div className="form-section-title">Academic Details</div>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="field-department">
                  Department <span className="required-star">*</span>
                </label>
                <select
                  id="field-department"
                  name="department"
                  className={`form-control ${errors.department ? 'error' : ''}`}
                  value={formData.department}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.department)}
                >
                  <option value="">Select department...</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.department}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-course">
                  Course <span className="required-star">*</span>
                </label>
                <select
                  id="field-course"
                  name="course"
                  className={`form-control ${errors.course ? 'error' : ''}`}
                  value={formData.course}
                  onChange={handleChange}
                  disabled={!formData.department}
                  aria-invalid={Boolean(errors.course)}
                >
                  <option value="">
                    {formData.department
                      ? 'Select course...'
                      : 'Choose a department first'}
                  </option>
                  {availableCourses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
                {errors.course && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.course}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-yearOfStudy">
                  Year of Study <span className="required-star">*</span>
                </label>
                <select
                  id="field-yearOfStudy"
                  name="yearOfStudy"
                  className={`form-control ${errors.yearOfStudy ? 'error' : ''}`}
                  value={formData.yearOfStudy}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.yearOfStudy)}
                >
                  <option value="">Select year...</option>
                  {YEARS_OF_STUDY.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
                {errors.yearOfStudy && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.yearOfStudy}
                  </span>
                )}
              </div>

              <div className="form-field full-width">
                <label className="form-label" htmlFor="field-address">
                  Address <span className="required-star">*</span>
                </label>
                <textarea
                  id="field-address"
                  name="address"
                  className={`form-control ${errors.address ? 'error' : ''}`}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street address, apartment/suite, city, state, postal code"
                  aria-invalid={Boolean(errors.address)}
                />
                {errors.address && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.address}
                  </span>
                )}
              </div>
            </div>

            <div className="form-actions">
              {isEditing && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onCancelEdit}
                  style={{ marginRight: 'auto' }}
                >
                  <X size={15} />
                  <span>Cancel Edit</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
              >
                <RotateCcw size={15} />
                <span>{isEditing ? 'Revert Changes' : 'Clear Form'}</span>
              </button>

              <button type="submit" className="btn btn-primary">
                {isEditing ? <Save size={15} /> : <UserPlus size={15} />}
                <span>{isEditing ? 'Update Student' : 'Register Student'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Live Student ID Card Preview */}
        <aside className="preview-card" aria-label="Student ID Card Preview">
          <div className="id-card-visual">
            <div className="id-card-top">
              <span className="id-card-org">Student Identity Card</span>
              <span
                className={`id-card-chip ${formData.status === 'Inactive' ? 'inactive' : ''}`}
              >
                {formData.status}
              </span>
            </div>

            <div className="id-card-profile">
              <div className="id-card-avatar">
                {getInitials(formData.fullName || 'New Student')}
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="id-card-name">
                  {formData.fullName.trim() || 'Student Full Name'}
                </div>
                <div className="id-card-id">{formData.id}</div>
              </div>
            </div>

            <div className="id-card-details">
              <div className="id-card-row">
                <span>Department</span>
                <span>{formData.department || 'Not selected'}</span>
              </div>
              <div className="id-card-row">
                <span>Course</span>
                <span>{formData.course || 'Not selected'}</span>
              </div>
              <div className="id-card-row">
                <span>Year</span>
                <span>{formData.yearOfStudy || '—'}</span>
              </div>
              <div className="id-card-row">
                <span>Email</span>
                <span>{formData.email.trim() || '—'}</span>
              </div>
            </div>
          </div>

          <div className="preview-note">
            <ShieldCheck size={17} />
            <div>
              <strong style={{ color: 'var(--navy-900)', display: 'block', marginBottom: 2 }}>
                Validation Protected
              </strong>
              All required fields, email uniqueness, and phone formats are checked before saving
              to browser LocalStorage.
            </div>
          </div>

          {Object.keys(errors).length === 0 && formData.fullName.trim() && formData.email.trim() && (
            <div
              className="preview-note"
              style={{
                background: 'var(--success-50)',
                borderColor: 'var(--success-100)',
                color: 'var(--success-600)',
              }}
            >
              <CheckCircle2 size={16} style={{ color: 'var(--success-600)' }} />
              <span>Preview updates live as you complete the registration form.</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
