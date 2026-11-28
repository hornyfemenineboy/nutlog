'use client';

import * as React from 'react';
import { useEffect } from 'react';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Sheet({ open, onClose, children }: SheetProps) {
  if (!open) return null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-200 no-print"
      onClick={onClose}
      aria-hidden="true"
    />
  );
}

export function SheetContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="sheet">
      <div className="sheet-handle" />
      <div className="sheet-content">{children}</div>
    </div>
  );
}