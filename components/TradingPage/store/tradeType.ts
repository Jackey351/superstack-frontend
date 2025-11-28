import { useCWI } from '@/hooks/use-cwi';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

export enum TradeType {
  SPOT = 'spot',
  PERPS = 'perps',
  HYPERCORE = 'hypercore',
}

export const useTradeType = () => {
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
  const getTradeTypeFromPathname = (pathname: string) => {
    return {
      tradeType: pathname.includes('perps')
        ? TradeType.PERPS
        : pathname.includes('hypercore')
          ? TradeType.HYPERCORE
          : TradeType.SPOT,
    };
  };

  if (
    pathname === '/' &&
    !isSettingOpenOnTradingPage &&
    !isResetOpenOnTradingPage
  ) {
    if (openOnTradingPage && JSON.parse(openOnTradingPage)) {
      if (lastVisitedMarket) {
        return getTradeTypeFromPathname(lastVisitedMarket);
      } else {
        return { tradeType: TradeType.PERPS };
      }
    }
  }

  return getTradeTypeFromPathname(pathname);
};
