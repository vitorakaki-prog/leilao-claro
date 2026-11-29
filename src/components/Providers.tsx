'use client';

import { useEffect } from 'react';
import { iniciarAnalytics } from '@/lib/analytics';
import { Identificar } from './auth';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => iniciarAnalytics(), []);
  return (
    <>
      <Identificar />
      {children}
    </>
  );
}
