'use client';

import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import React, { FC, Suspense, useEffect } from 'react';
// import FavoriteBar from '@/components/FavoriteBar';
import InviteCode from '@/components/InviteCode';
import ClientSideScrollRestorer from '@/components/ClientSideScrollRestorer';
import { useExported } from '@/context/exported';
import { useTransferUsdcToSol } from '@/hooks/useTransferUsdcToSol';
import { initialize } from '@/lib/application-insights';
import StatusIndicator from '@/components/StatusIndicator';
import RouteQueryInjector from './RouteQueryInjector';
import AnnouncementNotification from './announcements/components/AnnouncementNotification';
import MarketsSubNav from '@/components/MarketsSubNav';
import UnifiedModeBanner from '@/components/UnifiedModeBanner';

if (typeof window !== 'undefined') {
  initialize();
}

const LayoutContent: FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  // const { isInvited } = useContext(Context);
  const pathname = usePathname();
  const isTrenchMode = pathname === '/trenchmode';
  useExported();
  useTransferUsdcToSol();
  // const [isNoRendering] = useAtom(isNoRenderingAtom);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (!document) return;
      if (
        document.activeElement?.tagName === 'BUTTON' &&
        (event.code === 'Space' || event.code === 'Enter')
      ) {
        event.preventDefault(); // Prevent the default action (clicking the button)
      }
    };
    document.addEventListener('keydown', listener);
    return () => {
      document.removeEventListener('keydown', listener);
    };
  }, []);

  return (
    <Suspense fallback={null}>
      <div
        className={cn(
          'dark h-[100dvh] w-full bg-[hsl(230,20%,6%)] text-slate-50 antialiased',
          ![
            '/perps',
            '/spot',
            '/markets/crypto',
            '/markets/stocks',
            '/markets/commodities',
            '/markets/forex',
            '/hypercore',
            '/hyperevm',
            !!process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL &&
              `/${process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL}`,
          ]
            .filter(Boolean)
            .includes(pathname) && 'overflow-hidden',
          className,
        )}
      >
        <RouteQueryInjector />
        {!['/tos', '/privacy'].includes(pathname) && <InviteCode />}
        <div className="flex h-full w-full flex-col">
          <UnifiedModeBanner />
          <Header />
          {pathname.startsWith('/markets/') && <MarketsSubNav />}
          <StatusIndicator />
          <AnnouncementNotification />
          {isTrenchMode ? (
            children
          ) : (
            <div
              className="main-content-wrapper flex-1 overflow-auto"
              id="page-scroll-container"
            >
              {children}
            </div>
          )}
          <Footer />
        </div>
      </div>
      <ClientSideScrollRestorer />
    </Suspense>
  );
};

export default LayoutContent;
