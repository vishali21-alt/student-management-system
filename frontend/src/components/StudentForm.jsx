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
import { COURSE_SUGGESTIONS } from '../data/constants.js';
import { validateStudent, getInitials } from '../utils/studentUtils.js';

function createEmptyForm() {
  return {
    name: '',
    email: '',
    age: '',
    course: '',
  };
}

export default function StudentForm({
  students,
  editingStudent,
  isSubmitting = false,
  onSubmitStudent,
  onCancelEdit,
  onNotifyError,
}) {
  const isEditing = Boolean(editingStudent);

  const [formData, setFormData] = useState(() =>
    editingStudent
      ? {
          name: editingStudent.name || '',
          email: editingStudent.email || '',
          age: editingStudent.age ?? '',
          course: editingStudent.course || '',
        }
      : createEmptyForm()
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setFormData({
        name: editingStudent.name || '',
        email: editingStudent.email || '',
        age: editingStudent.age ?? '',
        course: editingStudent.course || '',
      });
    } else {
      setFormData(createEmptyForm());
    }
    setErrors({});
  }, [editingStudent]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleReset = () => {
    if (isEditing && editingStudent) {
      setFormData({
        name: editingStudent.name || '',
        email: editingStudent.email || '',
        age: editingStudent.age ?? '',
        course: editingStudent.course || '',
      });
    } else {
      setFormData(createEmptyForm());
    }
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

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
      name: formData.name.trim(),
      email: formData.email.trim(),
      age: Number(formData.age),
      course: formData.course.trim(),
    };

    onSubmitStudent(cleaned, isEditing);
  };

  const displayId = isEditing ? `#${editingStudent.id}` : 'Auto-assigned';

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-heading">
            {isEditing ? 'Update Student Record' : 'New Student Registration'}
          </h2>
          <p className="page-subheading">
            {isEditing
              ? `Modifying details for ${editingStudent.name} (ID #${editingStudent.id}).`
              : 'Fill out the fields below to save a new student directly to MySQL.'}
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
                #{editingStudent.id}
              </span>{' '}
              is assigned by MySQL and cannot be changed.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            <X size={14} />
            <span>Cancel Edit</span>
          </button>
        </div>
      )}

      <div className="form-layout">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="card-body">
            <div className="form-section-title">Student Details</div>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="field-id">
                  Student ID
                </label>
                <input
                  id="field-id"
                  type="text"
                  className="form-control readonly-id"
                  value={displayId}
                  readOnly
                />
                <span className="form-hint">
                  {isEditing ? 'MySQL primary key' : 'Generated by MySQL on save'}
                </span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="field-name">
                  Full Name <span className="required-star">*</span>
                </label>
                <input
                  id="field-name"
                  name="name"
                  type="text"
                  className={`form-control ${errors.name ? 'error' : ''}`}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Kishore Kumar"
                  maxLength={100}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.name}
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
                  placeholder="e.g. student@example.com"
                  maxLength={150}
                  disabled={isSubmitting}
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
                <label className="form-label" htmlFor="field-age">
                  Age <span className="required-star">*</span>
                </label>
                <input
                  id="field-age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  step="1"
                  className={`form-control ${errors.age ? 'error' : ''}`}
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g. 20"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.age)}
                />
                {errors.age && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.age}
                  </span>
                )}
              </div>

              <div className="form-field full-width">
                <label className="form-label" htmlFor="field-course">
                  Course <span className="required-star">*</span>
                </label>
                <input
                  id="field-course"
                  name="course"
                  type="text"
                  list="course-suggestions"
                  className={`form-control ${errors.course ? 'error' : ''}`}
                  value={formData.course}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science"
                  maxLength={100}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.course)}
                />
                <datalist id="course-suggestions">
                  {COURSE_SUGGESTIONS.map((course) => (
                    <option key={course} value={course} />
                  ))}
                </datalist>
                <span className="form-hint">Choose a suggestion or enter any course name</span>
                {errors.course && (
                  <span className="field-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.course}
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
                  disabled={isSubmitting}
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
                disabled={isSubmitting}
              >
                <RotateCcw size={15} />
                <span>{isEditing ? 'Revert Changes' : 'Clear Form'}</span>
              </button>

              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isEditing ? <Save size={15} /> : <UserPlus size={15} />}
                <span>
                  {isSubmitting
                    ? isEditing
                      ? 'Updating...'
                      : 'Saving...'
                    : isEditing
                    ? 'Update Student'
                    : 'Register Student'}
                </span>
              </button>
            </div>
          </div>
        </form>

        {/* Live Student ID Card Preview */}
        <aside className="preview-card" aria-label="Student ID Card Preview">
          <div className="id-card-visual">
            <div className="id-card-top">
              <span className="id-card-org">Student Identity Card</span>
              <span className="id-card-chip">{isEditing ? 'Saved' : 'New'}</span>
            </div>

            <div className="id-card-profile">
              <div className="id-card-avatar">
                {getInitials(formData.name || 'New Student')}
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="id-card-name">
                  {formData.name.trim() || 'Student Full Name'}
                </div>
                <div className="id-card-id">{displayId}</div>
              </div>
            </div>

            <div className="id-card-details">
              <div className="id-card-row">
                <span>Email</span>
                <span>{formData.email.trim() || '—'}</span>
              </div>
              <div className="id-card-row">
                <span>Age</span>
                <span>{formData.age !== '' ? `${formData.age} yrs` : '—'}</span>
              </div>
              <div className="id-card-row">
                <span>Course</span>
                <span>{formData.course.trim() || 'Not specified'}</span>
              </div>
            </div>
          </div>

          <div className="preview-note">
            <ShieldCheck size={17} />
            <div>
              <strong style={{ color: 'var(--navy-900)', display: 'block', marginBottom: 2 }}>
                Synced with MySQL
              </strong>
              Records are validated on both client and server and persisted directly to the
              MySQL database via the Express REST API.
            </div>
          </div>

          {Object.keys(errors).length === 0 &&
            formData.name.trim() &&
            formData.email.trim() &&
            formData.course.trim() && (
              <div
                className="preview-note"
                style={{
                  background: 'var(--success-50)',
                  borderColor: 'var(--success-100)',
                  color: 'var(--success-600)',
                }}
              >
                <CheckCircle2 size={16} style={{ color: 'var(--success-600)' }} />
                <span>Ready to save to MySQL.</span>
              </div>
            )}
        </aside>
      </div>
    </div>
  );
}
