import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'LeilãoClaro', template: '%s · LeilãoClaro' },
  description: 'Imóveis de leilão já analisados, com nota de A a E, o lance máximo que vale a pena e o porquê de cada número.',
  applicationName: 'LeilãoClaro',
  appleWebApp: { capable: true, title: 'LeilãoClaro', statusBarStyle: 'default' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f5f4' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
