import React, { useEffect } from 'react';
import { X, Pencil, Trash2 } from 'lucide-react';
import { formatDate, getInitials } from '../utils/studentUtils.js';

export default function StudentDetailModal({
  student,
  onClose,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    if (!student) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <div className="id-card-avatar" aria-hidden="true">
            {getInitials(student.fullName)}
          </div>
          <div style={{ minWidth: 0, paddingRight: 34 }}>
            <h2 id="detail-modal-title" style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
              {student.fullName}
            </h2>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 6,
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: '#93C5FD',
                  fontWeight: 600,
                }}
              >
                {student.id}
              </span>
              <span
                className={`id-card-chip ${student.status === 'Inactive' ? 'inactive' : ''}`}
              >
                {student.status}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="detail-close-btn"
            onClick={onClose}
            aria-label="Close student details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-field">
              <div className="detail-field-label">Email Address</div>
              <div className="detail-field-value">
                <a href={`mailto:${student.email}`} style={{ color: 'var(--blue-600)' }}>
                  {student.email}
                </a>
              </div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Phone Number</div>
              <div className="detail-field-value" style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                {student.phone}
              </div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Department</div>
              <div className="detail-field-value">{student.department}</div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Course</div>
              <div className="detail-field-value">{student.course}</div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Year of Study</div>
              <div className="detail-field-value">{student.yearOfStudy}</div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Gender</div>
              <div className="detail-field-value">{student.gender}</div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Date of Birth</div>
              <div className="detail-field-value">{formatDate(student.dob)}</div>
            </div>

            <div className="detail-field">
              <div className="detail-field-label">Registered On</div>
              <div className="detail-field-value">{formatDate(student.createdAt)}</div>
            </div>

            <div className="detail-field full">
              <div className="detail-field-label">Residential Address</div>
              <div className="detail-field-value">{student.address}</div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginRight: 'auto', color: 'var(--danger-600)' }}
            onClick={() => {
              onClose();
              onDelete(student);
            }}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>

          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit(student);
            }}
          >
            <Pencil size={15} />
            <span>Edit Record</span>
          </button>
        </div>
      </div>
    </div>
  );
}
