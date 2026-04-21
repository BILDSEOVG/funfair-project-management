import { useEffect, useState } from 'react';
import styles from './Toast.module.css';

export interface ToastData {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  undoAction?: () => void;
  duration?: number;
}

interface ToastProps {
  toast: ToastData;
  onDismiss: (id: string) => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const duration = toast.duration ?? 5000;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLeaving(true);
      setTimeout(() => onDismiss(toast.id), 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, duration, onDismiss]);

  const handleDismiss = () => {
    setIsLeaving(true);
    setTimeout(() => onDismiss(toast.id), 300);
  };

  const handleUndo = () => {
    if (toast.undoAction) {
      toast.undoAction();
      handleDismiss();
    }
  };

  return (
    <div className={`${styles.toast} ${styles[toast.type]} ${isLeaving ? styles.leaving : ''}`}>
      <span className={styles.message}>{toast.message}</span>
      <div className={styles.actions}>
        {toast.undoAction && (
          <button className={styles.undoButton} onClick={handleUndo}>
            Undo
          </button>
        )}
        <button className={styles.dismissButton} onClick={handleDismiss}>
          ×
        </button>
      </div>
      <div className={styles.progressBar} style={{ animationDuration: `${duration}ms` }} />
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
