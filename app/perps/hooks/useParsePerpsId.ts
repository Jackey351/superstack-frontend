import { useCWI } from '@/hooks/use-cwi';
import { useParams, usePathname } from 'next/navigation';
import { useMemo } from 'react';

function useTokenId() {
  const pathname = usePathname();
  const { tokenId } = useParams<{ tokenId: string }>();

  const { isSettingOpenOnTradingPage, isResetOpenOnTradingPage } = useCWI();
  const openOnTradingPage = useMemo(
    () => localStorage.getItem('openOnTradingPage'),
    [],
  );
  const lastVisitedMarket = useMemo(
    () => localStorage.getItem('lastVisitedMarket'),
    [],
  );

  if (
    pathname === '/' &&
    !isSettingOpenOnTradingPage &&
    !isResetOpenOnTradingPage
  ) {
    if (openOnTradingPage && JSON.parse(openOnTradingPage)) {
      if (lastVisitedMarket) {
        const path = lastVisitedMarket.split('/');
        return path[2];
      } else {
        return 'BTC';
      }
    }
  }

  return tokenId;
}

export function useParsePerpsId() {
  const tokenId = useTokenId();

  const decodedTokenId = decodeURIComponent(tokenId);

  return {
    tokenId: decodedTokenId,
    dex: decodedTokenId.includes(':')
      ? decodedTokenId.split(':')[0]
      : 'hyperliquid',
  };
}
