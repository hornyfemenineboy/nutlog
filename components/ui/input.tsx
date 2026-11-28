'use client';

import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helper?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, helper, id, ...props }, ref) => {
    const inputId = id || React.useId();
    return (
      <div className="input-wrapper">
        {label && (
          <label htmlFor={inputId} className="label">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full border border-line bg-surface text-text rounded-input focus:border-accent ${className}`}
          {...props}
        />
        {error && (
          <p className="text-xs text-accent">{error}</p>
        )}
        {helper && !error && (
          <p className="text-xs text-faint">{helper}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';