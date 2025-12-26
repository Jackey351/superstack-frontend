import { useEventCallback } from '@/hooks/use-event-callback';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { UserFillsResponse, WebSocketSubscription } from '@nktkas/hyperliquid';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Hex } from 'viem';

export function usePerpsFillHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const enabledRef = useRef(enabled);
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const {
    data: tradeHistoryDataRes,
    isLoading: isTradeHistoryLoading,
    error: tradeHistoryError,
    queries,
  } = useQueries({
    queries: [walletAddress, ...(vaultChildAddresses ?? [])].map((address) => ({
      queryKey: ['perps-fills', address as Hex],
      queryFn: ({ queryKey: [, address] }) =>
        hyperliquidService.getUserFillsByTime(address as Hex, 0),
      enabled: !!address && enabled,
      refetchOnWindowFocus: false,
    })),
    combine: useCallback(
      (queries: UseQueryResult<UserFillsResponse, Error>[]) => {
        return {
          queries,
          data: queries
            .reduce(
              (acc, item) => acc.concat(item.data ?? []),
              [] as UserFillsResponse,
            )
            .toSorted((a, b) => b.time - a.time),
          isLoading: queries.some((item) => item.isLoading),
          error: queries.find((item) => item.error)?.error,
        };
      },
      [],
    ),
  });

  const refetch = useEventCallback(() => {
    queries.forEach((item) => item.refetch());
  });
  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    if (!walletAddress) {
      return;
    }
    let cancelled = false;
    let unsub: WebSocketSubscription | null = null;
    hyperliquidService
      .subscribeToOrderUpdates(walletAddress as Hex, () => {
        if (enabledRef.current) {
          refetchRef.current();
        }
      })
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          unsub = sub;
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, [walletAddress]);

  return useMemo(() => {
    const tradeHistoryData: ((typeof tradeHistoryDataRes)[number] & {
      symbol: string;
      displayName: string;
      sizeDecimals: number;
    })[] = [];
    for (const fill of tradeHistoryDataRes ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: fill.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      tradeHistoryData.push({
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        sizeDecimals: tokenInfo.sizeDecimals,
        ...fill,
      });
    }

    return {
      tradeHistoryData: tradeHistoryData,
      isLoading: isTradeHistoryLoading,
      error: tradeHistoryError,
    };
  }, [
    isTradeHistoryLoading,
    tradeHistoryError,
    tradeHistoryDataRes,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    hyperCoreMarketData,
  ]);
}
