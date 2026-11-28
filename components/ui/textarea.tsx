'use client';

import * as React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helper?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', label, error, helper, id, ...props }, ref) => {
    const textareaId = id || React.useId();
    return (
      <div className="input-wrapper">
        {label && (
          <label htmlFor={textareaId} className="label">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={`w-full border border-line bg-surface text-text rounded-input focus:border-accent min-h-[100px] ${className}`}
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

Textarea.displayName = 'Textarea';