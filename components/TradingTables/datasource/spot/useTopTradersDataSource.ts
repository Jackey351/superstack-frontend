import { useEffect, useMemo, useState } from 'react';
import { TopTradersItem } from '../../tables/spot/useTopTradersTableColumns';
import { fetchTopTraders } from '@/api/tradeTable';
import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { isEqual } from 'lodash-es';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useTokenMint } from '@/hooks/use-token-mint';

export function useTopTradersDataSource() {
  const pathname = usePathname();
  const isHyperCore = pathname.includes('/hypercore/');
  const { tokenMint } = useTokenMint();
  const [topTradersData, setTopTradersData] = useState<TopTradersItem[]>([]);
  const { filterData } = useTradeFilter();

  const {
    data: topTradersDataRes,
    isLoading: topTradersResLoading,
    error: topTradersResError,
  } = useQuery({
    queryKey: ['top-traders', tokenMint],
    queryFn: ({ queryKey: [, tokenMint] }) =>
      fetchTopTraders({ token_address: tokenMint }),
    enabled: !!tokenMint && !isHyperCore,
  });

  const filteredTopTradersData = useMemo(() => {
    return topTradersData.filter((trader) => {
      if (filterData.traderAddress) {
        if (trader.traderAddress !== filterData.traderAddress) {
          return false;
        }
      }
      if (filterData.minUsdAmount) {
        if (trader.boughtInUsd < Number(filterData.minUsdAmount)) {
          return false;
        }
      }
      if (filterData.maxUsdAmount) {
        if (trader.boughtInUsd > Number(filterData.maxUsdAmount)) {
          return false;
        }
      }
      return true;
    });
  }, [topTradersData, filterData]);

  useEffect(() => {
    if (topTradersDataRes) {
      setTopTradersData((prev) => {
        const newData: TopTradersItem[] = [];
        for (const trader of topTradersDataRes) {
          newData.push({
            boughtInNative: trader.boughtUiAmount,
            boughtInUsd: trader.boughtUsd,
            soldInNative: trader.soldUiAmount,
            soldInUsd: trader.soldUsd,
            pnlInUsd: trader.pnlUsd,
            remainingUSD: trader.remainingUsd,
            remainingPercentage: trader.remainingPercentage,
            traderAddress: trader.maker,
            traderUrl: `https://solscan.io/address/${trader.maker}`,
          });
        }
        if (isEqual(prev, newData)) return prev;
        return newData;
      });
    }
  }, [topTradersDataRes]);

  return {
    topTradersData: filteredTopTradersData,
    topTradersLoading: topTradersResLoading,
    topTradersError: topTradersResError,
  };
}
