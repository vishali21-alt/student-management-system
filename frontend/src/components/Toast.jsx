import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 3800);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const iconMap = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info,
  };
  const Icon = iconMap[toast.type] || CheckCircle2;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast ${toast.type || 'success'}`}>
        <div className="toast-icon" aria-hidden="true">
          <Icon size={18} />
        </div>
        <div className="toast-content">
          <div className="toast-title">{toast.title}</div>
          {toast.message && <div className="toast-message">{toast.message}</div>}
        </div>
        <button
          type="button"
          className="toast-close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
