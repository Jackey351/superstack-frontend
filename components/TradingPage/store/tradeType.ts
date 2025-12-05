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
  const { isResetOpenOnMarketsPage } = useCWI();

  const openOnMarketsPage = useMemo(
    () => localStorage.getItem('openOnMarketsPage'),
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
    // !isSettingOpenOnMarketsPage &&
    !isResetOpenOnMarketsPage
  ) {
    if (!openOnMarketsPage || !JSON.parse(openOnMarketsPage)) {
      if (lastVisitedMarket) {
        return getTradeTypeFromPathname(lastVisitedMarket);
      } else {
        return { tradeType: TradeType.PERPS };
      }
    }
  }

  return getTradeTypeFromPathname(pathname);
};
