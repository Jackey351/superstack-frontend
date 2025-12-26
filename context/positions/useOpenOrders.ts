import { fetchOpenOrders, OpenOrder } from '@/api/tradeTable';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { isEqual } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { FrontendOpenOrdersResponse } from '@nktkas/hyperliquid';
import { LighterOrder, useLighter } from '@/services/lighter';

export function useOpenOrders() {
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const lighterState = useLighter();

  const { wallet } = useActiveWallet();

  const [perpsOpenOrdersData, setPerpsOpenOrdersData] =
    useState<FrontendOpenOrdersResponse>([]);
  const [hypercoreOpenOrdersData, setHypercoreOpenOrdersData] =
    useState<FrontendOpenOrdersResponse>([]);
  const [spotOpenOrdersData, setSpotOpenOrdersData] = useState<OpenOrder[]>([]);

  const {
    data: spotOpenOrdersDataRes,
    isLoading: spotOpenOrdersLoading,
    error: spotOpenOrdersError,
    refetch: refetchSpotOpenOrders,
  } = useQuery({
    queryKey: [
      'spot-open-orders',
      { wallet_address: wallet?.solanaAddress ?? '' },
    ],
    queryFn: ({ queryKey: [_, params] }) => fetchOpenOrders(params),
    enabled: !!wallet?.solanaAddress,
    // refetchInterval: 5000,
  });

  const lighterPerpsOpenOrdersData = useMemo<LighterOrder[]>(() => {
    return Object.values(
      lighterState.accounts?.[lighterState.accountIndex]?.activeOrders?.[0] ??
        [],
    );
  }, [lighterState.accounts, lighterState.accountIndex]);

  useEffect(() => {
    setPerpsOpenOrdersData((prev) => {
      const perpsOpenOrders = hyperliquidUserData?.openOrders?.filter((i) => {
        const tokenInfo = getHyperliquidCoinInfo({
          symbol: i.coin,
          chain: TokenChain.HyperPerps,
          perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
          perpsMarketDataList: perpsMarketData,
          hyperCoreMarketData,
          activeAssetData: undefined,
        });
        return !!tokenInfo;
      });
      if (isEqual(prev, perpsOpenOrders)) {
        return prev;
      }
      return perpsOpenOrders ?? [];
    });
    setHypercoreOpenOrdersData((prev) => {
      const hypercoreOpenOrders = hyperliquidUserData?.openOrders?.filter(
        (i) => {
          const tokenInfo = getHyperliquidCoinInfo({
            universeName: i.coin,
            chain: TokenChain.HyperCore,
            hyperCoreMarketData: hyperCoreMarketData,
            spotBalances: hyperliquidUserData?.spotBalances ?? [],
          });
          return !!tokenInfo;
        },
      );
      if (isEqual(prev, hypercoreOpenOrders)) {
        return prev;
      }
      return hypercoreOpenOrders ?? [];
    });
  }, [hyperCoreMarketData, perpsMarketData, hyperliquidUserData]);
  useEffect(() => {
    setSpotOpenOrdersData((prev) => {
      if (isEqual(prev, spotOpenOrdersDataRes)) {
        return prev;
      }
      return spotOpenOrdersDataRes ?? [];
    });
  }, [spotOpenOrdersDataRes]);
  useEffect(() => {
    const handler = () => {
      setTimeout(() => {
        refetchSpotOpenOrders();
      }, 2000);
    };
    window.addEventListener('trade-success', handler);
    return () => {
      window.removeEventListener('trade-success', handler);
    };
  }, [refetchSpotOpenOrders]);

  return {
    perpsOpenOrdersData,
    hypercoreOpenOrdersData,
    lighterPerpsOpenOrdersData,
    spotOpenOrdersData,
    spotOpenOrdersLoading,
    spotOpenOrdersError,
  };
}
