import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { ptBR } from '@clerk/localizations';
import { CLERK_ATIVO } from '@/lib/config';
import { Providers } from '@/components/Providers';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'O Leiloeiro', template: '%s · O Leiloeiro' },
  description: 'Imóveis de leilão já analisados, com nota de A a E, o lance máximo que vale a pena e o porquê de cada número.',
  applicationName: 'O Leiloeiro',
  appleWebApp: { capable: true, title: 'O Leiloeiro', statusBarStyle: 'default' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f5f4' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const corpo = (
    <html lang="pt-BR" className={inter.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
  // Sem a chave do Clerk, o site roda sem login.
  return CLERK_ATIVO ? (
    <ClerkProvider localization={ptBR} appearance={{ variables: { colorPrimary: '#1a1a1a', borderRadius: '0.75rem' } }}>
      {corpo}
    </ClerkProvider>
  ) : (
    corpo
  );
}
