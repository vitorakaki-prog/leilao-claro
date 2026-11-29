// Serviços externos ligados por variáveis de ambiente (configuradas na Vercel).
// Sem as chaves, o site funciona normalmente: sem login e sem registro de uso.

export const CLERK_ATIVO = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
export const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';
