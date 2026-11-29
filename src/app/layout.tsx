import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { ptBR } from '@clerk/localizations';
import { CLERK_ATIVO } from '@/lib/config';
import { Providers } from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'LeilãoClaro', template: '%s · LeilãoClaro' },
  description: 'Imóveis de leilão já analisados, com nota de A a E, o lance máximo que vale a pena e o porquê de cada número.',
  applicationName: 'LeilãoClaro',
  appleWebApp: { capable: true, title: 'LeilãoClaro', statusBarStyle: 'default' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f5f4' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const corpo = (
    <html lang="pt-BR">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
  // Sem a chave do Clerk, o site roda sem login.
  return CLERK_ATIVO ? (
    <ClerkProvider localization={ptBR} appearance={{ variables: { colorPrimary: '#1c1917', borderRadius: '0.75rem' } }}>
      {corpo}
    </ClerkProvider>
  ) : (
    corpo
  );
}
