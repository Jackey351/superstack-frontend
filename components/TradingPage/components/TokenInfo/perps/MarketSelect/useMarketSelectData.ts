import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { usePerpsTokenInfo } from '@/components/TradingPage/store/perps/usePerpsTokenInfo';
import { MARKET_ID_TO_NAME } from '@/components/MarketIcon/MarketIcon';
import { PerpData } from '@/context/hyperliquid/useQueryPerpsData';
import { assetDataAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { useAtomValue } from 'jotai';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export type MarketSelectData = Omit<PerpData, 'coinIndex'> & {
  marketName: string;
  chain?: string;
  perpId: string;
};

const getBaseSymbol = (perpId: string): string => {
  return perpId.includes(':') ? perpId.split(':')[1] : perpId;
};

const getDeployer = (perpId: string): string => {
  return perpId.includes(':') ? perpId.split(':')[0] : 'hyperliquid';
};

export function useMarketSelectData(setIsOpen: (isOpen: boolean) => void) {
  const { universe } = usePerpsTokenInfo();
  const assetData = useAtomValue(assetDataAtom);
  const { tokenId: currentPerpId } = useParsePerpsId();
  const router = useRouter();

  const data = useMemo<MarketSelectData[]>(() => {
    if (!universe || !assetData) return [];

    // Get base symbol from current universe
    const baseSymbol = getBaseSymbol(universe.name);

    // Find all entries in assetData that match this base symbol
    const matchingEntries: MarketSelectData[] = [];

    for (const [perpId, data] of Object.entries(assetData)) {
      if (!data) continue;
      if (getBaseSymbol(perpId) !== baseSymbol) continue;

      const deployer = getDeployer(perpId);
      const displayName = MARKET_ID_TO_NAME[deployer] ?? deployer;
      const assetCtx = data.assetCtx;

      matchingEntries.push({
        ...data.universe,
        ...assetCtx,
        displaySymbol: baseSymbol,
        coinIndex: 0,
        metaIndex: 0,
        marginTables: [],
        lastPx: assetCtx.midPx ?? assetCtx.markPx ?? assetCtx.oraclePx ?? '0',
        change24h:
          (Number(assetCtx.markPx) - Number(assetCtx.prevDayPx)) /
          Number(assetCtx.prevDayPx),
        openInterestUsd:
          Number(assetCtx.openInterest) * Number(assetCtx.oraclePx),
        marketName: displayName,
        chain: deployer,
        perpId,
        collateralTokenIndex: universe.collateralTokenIndex,
      } as MarketSelectData);
    }

    // Sort: hyperliquid first, then by open interest
    matchingEntries.sort((a, b) => {
      if (a.chain === 'hyperliquid') return -1;
      if (b.chain === 'hyperliquid') return 1;
      return (b.openInterestUsd ?? 0) - (a.openInterestUsd ?? 0);
    });

    return matchingEntries;
  }, [universe, assetData]);

  const handleRowClick = useCallback(
    (row: MarketSelectData) => () => {
      setIsOpen(false);
      router.push(`/perps/${row.perpId}`);
    },
    [setIsOpen, router],
  );

  return {
    data,
    currentPerpId,
    handleRowClick,
  };
}
