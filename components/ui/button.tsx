'use client';

import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', children, disabled, ...props }, ref) => {
    const variants = {
      primary: 'bg-accent text-bg hover:bg-accent-dim active:bg-accent-dim',
      secondary: 'bg-surface-2 border border-line text-text hover:bg-line',
      ghost: 'text-text-dim hover:bg-surface-2 hover:text-text',
      danger: 'bg-accent text-bg hover:bg-accent-dim',
    };

    const sizes = {
      sm: 'h-32 px-3 text-sm',
      md: 'h-40 px-12 text-sm',
      lg: 'h-48 px-16 text-base',
    };

    return (
      <button
        ref={ref}
        className={`btn rounded-button inline-flex items-center justify-center gap-2 transition-colors duration-120 ease-out disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';