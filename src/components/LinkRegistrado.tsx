'use client';

import { registrar } from '@/lib/analytics';

/** Link externo que registra o toque (evento no PostHog). */
export function LinkRegistrado({ evento, dados, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { evento: string; dados?: Record<string, unknown> }) {
  return <a {...props} onClick={(e) => { registrar(evento, dados); props.onClick?.(e); }} />;
}
