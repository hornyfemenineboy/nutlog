'use client';

import * as React from 'react';
import { useEffect } from 'react';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  closeLabel?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  children,
  closeLabel = 'close',
}: DialogProps) {
  if (!open) return null;

  return (
    <div className="dialog-overlay no-print" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          {title && <h2 className="dialog-title">{title}</h2>}
          <button
            className="dialog-close"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="dialog-content">{children}</div>
      </div>
    </div>
  );
}