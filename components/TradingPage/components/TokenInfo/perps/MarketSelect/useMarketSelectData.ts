import { usePerpsTokenInfo } from '@/components/TradingPage/store/perps/usePerpsTokenInfo';
import { useSelectedMarket } from '@/components/TradingPage/store/perps/useSelectedMarket';
import { IS_PROD_UAT_ENV } from '@/constants';
import { PerpData } from '@/context/hyperliquid/useQueryPerpsData';
import { truthy } from '@/lib/utils';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export type MarketSelectData = Omit<PerpData, 'coinIndex'> & {
  marketName: string;
  chain?: string;
};

export function useMarketSelectData(setIsOpen: (isOpen: boolean) => void) {
  const { assetCtxs, universe } = usePerpsTokenInfo();
  const { handleSelectMarket } = useSelectedMarket();
  const router = useRouter();

  const data = useMemo<MarketSelectData[]>(() => {
    if (!universe || !assetCtxs) return [];
    const data = {
      ...universe,
      ...assetCtxs,
      lastPx: assetCtxs.midPx ?? assetCtxs.markPx ?? assetCtxs.oraclePx ?? '0',
      change24h:
        (Number(assetCtxs.markPx) - Number(assetCtxs.prevDayPx)) /
        Number(assetCtxs.prevDayPx),
      openInterestUsd:
        Number(assetCtxs.openInterest) * Number(assetCtxs.oraclePx),
    };
    return [
      { ...data, marketName: 'Hyperliquid', chain: 'hyperliquid' },
      !IS_PROD_UAT_ENV &&
        ({
          name: data.name,
          szDecimals: 0,
          maxLeverage: 0,
          onlyIsolated: false,
          isDelisted: false,
          markPx: '0',
          change24h: 0,
          dayNtlVlm: '0',
          funding: '0',
          openInterestUsd: 0,
          marketName: 'Lighter',
          chain: 'lighter',
        } as unknown as MarketSelectData),
    ].filter(truthy);
  }, [universe, assetCtxs]);

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleRowClick = useCallback(
    (row: MarketSelectData) => () => {
      handleSelectMarket(row.marketName);
      setIsOpen(false);

      const current = new URLSearchParams(Array.from(searchParams.entries()));
      current.set('provider', row.marketName.toLowerCase());

      const search = current.toString();
      const query = search ? `?${search}` : '';
      router.push(`${pathname}${query}`);
    },
    [handleSelectMarket, setIsOpen, pathname, searchParams, router],
  );

  return {
    data,
    handleRowClick,
  };
}
