'use client';

import * as React from 'react';

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
  local?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

export const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
  ({ className = '', active, local, onClick, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick?.();
          }
        }}
        className={`chip transition-colors duration-120 ease-out cursor-pointer ${active ? 'chip.active' : ''} ${local ? 'chip-local' : ''} ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Chip.displayName = 'Chip';