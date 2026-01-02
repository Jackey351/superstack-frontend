'use client';

import { useMemo } from 'react';
import { useCWI } from './use-cwi';
import { usePathname } from 'next/navigation';

export function useOpenOnMarketsPage() {
  const pathname = usePathname();
  const { isResetOpenOnMarketsPage } = useCWI();
  const openOnMarketsPage = useMemo(
    () => localStorage.getItem('openOnMarketsPage'),
    [],
  );
  const lastVisitedMarket = useMemo(
    () => localStorage.getItem('lastVisitedMarket'),
    [pathname.startsWith('/markets/') ? null : pathname],
  );
  const isOpenOnMarketsPage =
    pathname === '/' &&
    // !isSettingOpenOnMarketsPage &&
    !isResetOpenOnMarketsPage &&
    openOnMarketsPage &&
    JSON.parse(openOnMarketsPage);

  const isLastVisitedMarketHypercore =
    !isOpenOnMarketsPage && !!lastVisitedMarket?.includes('hypercore');

  const isLastVisitedMarketPerps =
    !isOpenOnMarketsPage && !!lastVisitedMarket?.includes('perps');

  return {
    isOpenOnMarketsPage,
    lastVisitedMarket,
    isLastVisitedMarketHypercore,
    isLastVisitedMarketPerps,
  };
}
