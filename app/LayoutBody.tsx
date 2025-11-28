'use client';

import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';
import LayoutContent from './LayoutContent';
import Script from 'next/script';
import ContextGroup from './ContextGroup';
import { BridgeNotificationProvider } from '@/components/BridgeNotificationProvider';

export default function LayoutBody({
  children,
  className,
  locale = 'en',
}: Readonly<{
  locale: string;
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <html lang={locale} className="h-full w-full">
      <head>
        <link
          rel="preconnect"
          crossOrigin="anonymous"
          href={process.env.NEXT_PUBLIC_WALLET_BASE_URL}
        />
        <link
          rel="preconnect"
          crossOrigin="anonymous"
          href={process.env.NEXT_PUBLIC_API_BASE_URL}
        />
        <link
          rel="preconnect"
          crossOrigin="anonymous"
          href={process.env.NEXT_PUBLIC_SOLANA_RPC_URL}
        />
        <link
          rel="preconnect"
          crossOrigin="anonymous"
          href="https://superstack.xyz"
        />
        <link
          rel="preconnect"
          crossOrigin="anonymous"
          href="https://api.hyperliquid.xyz"
        />
        <Script
          strategy="beforeInteractive"
          src="/charting_library/charting_library/charting_library.standalone.js"
        />
        <Script
          strategy="beforeInteractive"
          src="/charting_library/datafeeds/udf/dist/bundle.js"
        />
      </head>
      <body className={cn('relative h-full w-full overflow-hidden', className)}>
        <ContextGroup>
          <BridgeNotificationProvider>
            <LayoutContent>{children}</LayoutContent>
            <Toaster />
          </BridgeNotificationProvider>
        </ContextGroup>
      </body>
    </html>
  );
}
