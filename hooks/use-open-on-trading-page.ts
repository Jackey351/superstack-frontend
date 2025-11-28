'use client';

import { useMemo } from 'react';
import { useCWI } from './use-cwi';
import { usePathname } from 'next/navigation';

export function useOpenOnTradingPage() {
  const pathname = usePathname();
  const { isSettingOpenOnTradingPage, isResetOpenOnTradingPage } = useCWI();
  const openOnTradingPage = useMemo(
    () => localStorage.getItem('openOnTradingPage'),
    [],
  );
  const lastVisitedMarket = useMemo(
    () => localStorage.getItem('lastVisitedMarket'),
    [],
  );
  const isOpenOnTradingPage =
    pathname === '/' &&
    !isSettingOpenOnTradingPage &&
    !isResetOpenOnTradingPage &&
    openOnTradingPage &&
    JSON.parse(openOnTradingPage);

  const isLastVisitedMarketHypercore =
    isOpenOnTradingPage && lastVisitedMarket?.includes('hypercore');

  const isLastVisitedMarketPerps =
    isOpenOnTradingPage && lastVisitedMarket?.includes('perps');

  return {
    isOpenOnTradingPage,
    lastVisitedMarket,
    isLastVisitedMarketHypercore,
    isLastVisitedMarketPerps,
  };
}
