'use client';

import * as React from 'react';
import { Nav } from '@/components/ui/nav';

interface PageShellProps {
  children: React.ReactNode;
  title?: string;
}

export function PageShell({ children, title }: PageShellProps) {
  return (
    <div className="page">
      <div className="container">
        <Nav />
        <main className="page-main">
          {title && <h1 className="text-text text-sm mb-8">{title}</h1>}
          {children}
        </main>
      </div>
    </div>
  );
}