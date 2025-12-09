import { USD_DECIMALS } from '@/constants';
import { useEventCallback } from '@/hooks/use-event-callback';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { UserFillsResponse, WebSocketSubscription } from '@nktkas/hyperliquid';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import BigNumber from 'bignumber.js';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Hex } from 'viem';
import { TradeHistoryItem } from '../../tables/perps/useTradeHistoryTable';

export function useTradeHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const router = useRouter();
  const enabledRef = useRef(enabled);
  const { perpsMarketData } = useHyperliquidMarketData();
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
    const tradeHistoryData: TradeHistoryItem[] = [];
    for (const fill of tradeHistoryDataRes ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: fill.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      tradeHistoryData.push({
        unixTimestamp: fill.time / 1000,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: fill.side === 'B',
        onClick: () => {
          router.push(`/perps/${fill.coin}`);
        },
        chain: TokenChain.HyperPerps,
        amountInNative: fill.sz,
        amountInUsd: (Number(fill.sz) * Number(fill.px)).toFixed(USD_DECIMALS),
        priceInUsd: fill.px,
        pnlInUsd: fill.closedPnl,
        pnlPercentage: BigNumber(fill.closedPnl)
          .dividedBy(Number(fill.sz) * Number(fill.px))
          .multipliedBy(100)
          .toNumber(),
        entryPriceInUSD: fill.px,
        markPriceInUSD:
          perpsMarketData.find((market) => market.name === fill.coin)?.markPx ??
          '0',
        sizeDecimals: tokenInfo.sizeDecimals,
        side: (() => {
          const isLiquidation = 'liquidation' in fill && fill.liquidation;
          const dir = fill.dir;
          if (isLiquidation) {
            return `Market Order Liquidation: ${dir}`;
          }
          return dir;
        })(),
        feeInNative: fill.fee,
        feeTokenSymbol: fill.feeToken,
        isTaker: fill.crossed,
      });
    }
    return {
      tradeHistoryData: tradeHistoryData.sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      isLoading: isTradeHistoryLoading,
      error: tradeHistoryError,
    };
  }, [
    isTradeHistoryLoading,
    tradeHistoryError,
    tradeHistoryDataRes,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    router,
  ]);
}
