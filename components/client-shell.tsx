'use client';

import * as React from 'react';
import { Providers } from '@/components/providers';

export function ClientShell({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>;
}