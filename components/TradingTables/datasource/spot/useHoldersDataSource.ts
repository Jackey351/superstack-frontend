import { useEffect, useMemo, useState } from 'react';
import { HoldersItem } from '../../tables/spot/useHoldersTableColumns';
import { isEqual } from 'lodash-es';
import { useQuery } from '@tanstack/react-query';
import { fetchHolders } from '@/api/tradeTable';
import { usePathname } from 'next/navigation';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useTokenMint } from '@/hooks/use-token-mint';

export function useHoldersDataSource() {
  const pathname = usePathname();
  const isHyperCore = pathname.includes('/hypercore/');
  const { tokenMint } = useTokenMint();
  const {
    data: holdersDataRes,
    isLoading: holdersResLoading,
    error: holdersResError,
  } = useQuery({
    queryKey: ['holders', tokenMint],
    queryFn: ({ queryKey: [, tokenMint] }) =>
      fetchHolders({ token_address: tokenMint }),
    enabled: !!tokenMint && !isHyperCore,
  });
  const [holdersData, setHoldersData] = useState<HoldersItem[]>([]);
  const { filterData } = useTradeFilter();

  const filteredHoldersData = useMemo(() => {
    return holdersData.filter((holder) => {
      if (filterData.traderAddress) {
        if (holder.traderAddress !== filterData.traderAddress) {
          return false;
        }
      }
      if (filterData.minUsdAmount) {
        if (holder.boughtInUsd < Number(filterData.minUsdAmount)) {
          return false;
        }
      }
      if (filterData.maxUsdAmount) {
        if (holder.boughtInUsd > Number(filterData.maxUsdAmount)) {
          return false;
        }
      }
      return true;
    });
  }, [holdersData, filterData]);

  useEffect(() => {
    setHoldersData((prev) => {
      const newData: HoldersItem[] = [];
      for (const holder of holdersDataRes?.holders || []) {
        newData.push({
          boughtInNative: holder.boughtUiAmount,
          boughtInUsd: holder.boughtUsd,
          soldInNative: holder.soldUiAmount,
          soldInUsd: holder.soldUsd,
          pnlInUsd: holder.pnlUsd,
          remainingUSD: holder.remainingUsd,
          remainingPercentage: holder.remainingPercentage,
          traderAddress: holder.maker,
          traderUrl: `https://solscan.io/address/${holder.maker}`,
        });
      }
      if (isEqual(prev, newData)) return prev;
      return newData;
    });
  }, [holdersDataRes]);

  return {
    holdersData: filteredHoldersData,
    holdersLoading: holdersResLoading,
    holdersError: holdersResError,
  };
}
