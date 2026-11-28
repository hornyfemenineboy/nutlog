'use client';

import * as React from 'react';
import { ToastManager } from '@/components/ui/toast';

interface ToastItem {
  id: string;
  message: string;
  achievement?: boolean;
}

interface ToastContextType {
  show: (message: string, achievement?: boolean, duration?: number) => string;
  dismiss: (id: string) => void;
  toasts: ToastItem[];
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const show = (message: string, achievement = false, duration = 8000): string => {
    const id = crypto.randomUUID();
    const toast: ToastItem = { id, message, achievement };
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
    return id;
  };

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ show, dismiss, toasts }}>
      {children}
      <ToastManager toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}