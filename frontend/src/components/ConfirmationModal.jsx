import React, { useEffect } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { getInitials, getDepartmentStyle } from '../utils/studentUtils.js';

export default function ConfirmationModal({
  isOpen,
  title = 'Delete Student Record',
  message = 'Are you sure you want to delete this student record? This action cannot be undone.',
  confirmLabel = 'Delete Record',
  cancelLabel = 'Cancel',
  student,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const deptStyle = student ? getDepartmentStyle(student.department) : null;

  return (
    <div
      className="modal-backdrop"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          <div className="modal-icon-danger" aria-hidden="true">
            <AlertTriangle size={24} />
          </div>

          <h2 id="confirm-modal-title" className="modal-title">
            {title}
          </h2>
          <p className="modal-message">{message}</p>

          {student && (
            <div className="modal-target-preview">
              <div
                className="avatar-circle"
                style={{
                  background: deptStyle.bg,
                  color: deptStyle.text,
                  borderColor: deptStyle.border,
                }}
              >
                {getInitials(student.fullName)}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: 13.5 }}>
                  {student.fullName}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', wordBreak: 'break-word' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                    {student.id}
                  </span>{' '}
                  • {student.email}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            autoFocus
          >
            <Trash2 size={15} />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
