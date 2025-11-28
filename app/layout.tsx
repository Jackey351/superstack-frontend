import type { Metadata, Viewport } from 'next';
import './globals.css';
import LayoutBody from './LayoutBody';
import localFont from 'next/font/local';
import { getLocale } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { CURRENT_ORIGIN_URL } from '@/constants';

const proximaNova = localFont({
  src: '../public/fonts/proximanova_regular.ttf',
  variable: '--font-proxima-nova',
});

const menlo = localFont({
  src: '../public/fonts/Menlo-Regular.woff2',
  variable: '--font-menlo',
});

export const metadata: Metadata = {
  title: 'SUPERSTACK',
  description: 'Trade Fast, Stack Faster',
  applicationName: 'SUPERSTACK',
  authors: [{ name: 'SUPERSTACK' }],
  creator: 'SUPERSTACK',
  publisher: 'SUPERSTACK',
  openGraph: {
    title: 'SUPERSTACK',
    description: 'Trade Fast, Stack Faster',
    siteName: 'SUPERSTACK',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${CURRENT_ORIGIN_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'SUPERSTACK',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SUPERSTACK',
    description: 'Trade Fast, Stack Faster',
    images: `${CURRENT_ORIGIN_URL}/og-image.png`,
    creator: '@superstackxyz',
  },
  icons: {
    icon: [{ url: `/favicon.ico`, sizes: 'any' }],
    apple: [{ url: `${CURRENT_ORIGIN_URL}/logo192x192.png`, sizes: '192x192' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <NextIntlClientProvider>
      <LayoutBody
        locale={locale}
        className={`${proximaNova.variable} ${menlo.variable}`}
      >
        {children}
      </LayoutBody>
    </NextIntlClientProvider>
  );
}
