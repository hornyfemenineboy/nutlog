'use client';

import * as React from 'react';

export interface ToastProps {
  message: string;
  achievement?: boolean;
  onClose?: () => void;
  duration?: number;
}

export function Toast({
  message,
  achievement = false,
  onClose,
  duration = 8000,
}: ToastProps) {
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  return (
    <div
      className={`toast ${achievement ? 'toast-achievement' : ''} no-print`}
      role="alert"
      aria-live="polite"
    >
      {message}
    </div>
  );
}

export interface ToastManagerProps {
  toasts: Array<{ id: string; message: string; achievement?: boolean }>;
  onDismiss: (id: string) => void;
}

export function ToastManager({ toasts, onDismiss }: ToastManagerProps) {
  return (
    <div className="fixed bottom-[100px] left-1/2 -translate-x-1/2 z-300 flex flex-col gap-4 pointer-events-none no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto toast ${t.achievement ? 'toast-achievement' : ''}`}
          role="alert"
          aria-live="polite"
          onClick={() => onDismiss(t.id)}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}