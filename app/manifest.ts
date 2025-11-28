// app/manifest.ts
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    theme_color: '#0c0c0d',
    background_color: '#000000',
    icons: [
      {
        sizes: '192x192',
        src: 'logo192x192.png',
        type: 'image/png',
      },
      {
        sizes: '512x512',
        src: 'logo512x512.png',
        type: 'image/png',
      },
    ],
    orientation: 'any',
    display: 'standalone',
    dir: 'auto',
    lang: 'en-US',
    name: 'SUPERSTACK',
    short_name: 'SUPERSTACK',
    scope: '/',
    start_url: '/',
    description: 'Trade Fast, Stack Faster',
  };
}
