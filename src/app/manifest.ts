import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'O Leiloeiro',
    short_name: 'O Leiloeiro',
    description: 'Imóveis de leilão já analisados, com nota de A a E e o lance máximo que vale a pena.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#f5f5f4',
    lang: 'pt-BR',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
