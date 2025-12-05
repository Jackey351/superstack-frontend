import { useCallback, useEffect, useMemo, useRef } from 'react';
import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import { Subscription, UserFillsResponse } from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import { useQueries, useQuery, UseQueryResult } from '@tanstack/react-query';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useEventCallback } from '@/hooks/use-event-callback';
import { TradeHistoryItem } from '../../tables/perps/useTradeHistoryTable';
import { USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';
import { lighterService } from '@/services/lighter';
import { useActiveWallet } from '@/context/wallet';
import { useLighter } from '@/services/lighter/useLighter';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';

export function useTradeHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const { wallet } = useActiveWallet();
  const lighterState = useLighter();
  const activeOrders = useMemo(() => {
    return lighterState.accounts?.[lighterState.accountIndex]?.activeOrders;
  }, [lighterState.accounts, lighterState.accountIndex]);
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
  const {
    data: lighterTradeHistoryDataRes,
    isLoading: isLighterTradeHistoryLoading,
    error: lighterTradeHistoryError,
    refetch: refetchLighterTradeHistory,
  } = useQuery({
    queryKey: [
      'lighter-perps-trade-history',
      { account_index: lighterState.accountIndex, limit: 100 },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      lighterService.getTradeHistory(params),
    enabled:
      walletAddress === wallet?.ethereumAddress &&
      enabled &&
      !!lighterState.accountIndex,
    refetchOnWindowFocus: false,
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
    if (enabled) {
      refetchLighterTradeHistory();
    }
  }, [enabled, refetchLighterTradeHistory, activeOrders]);
  useEffect(() => {
    if (!walletAddress) {
      return;
    }
    let cancelled = false;
    let unsub: Subscription | null = null;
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
    for (const trade of lighterTradeHistoryDataRes?.trades ?? []) {
      const tokenInfo = getLighterCoinInfo({
        marketId: trade.market_id,
        chain: TokenChain.LighterPerps,
        perpsMarketsStats: lighterState.perpsMarketsStats,
        perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
        accountData: lighterState.accounts?.[lighterState.accountIndex],
      });
      if (!tokenInfo) {
        continue;
      }
      tradeHistoryData.push({
        unixTimestamp: trade.timestamp / 1000,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: !trade.is_maker_ask,
        onClick: () => {
          router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
        },
        chain: TokenChain.LighterPerps,
        amountInNative: trade.size,
        amountInUsd: BigNumber(trade.size)
          .multipliedBy(trade.price)
          .toFixed(USD_DECIMALS),
        priceInUsd: trade.price,
        pnlInUsd: '0',
        pnlPercentage: 0,
        entryPriceInUSD: trade.price,
        markPriceInUSD: tokenInfo.currentPriceInUSD,
        sizeDecimals: tokenInfo.sizeDecimals,
        side: trade.type,
        feeInNative: null,
        feeTokenSymbol: null,
        isTaker: trade.is_maker_ask,
      });
    }
    return {
      tradeHistoryData: tradeHistoryData.sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      isLoading: isTradeHistoryLoading || isLighterTradeHistoryLoading,
      error: tradeHistoryError || lighterTradeHistoryError,
    };
  }, [
    isTradeHistoryLoading,
    isLighterTradeHistoryLoading,
    tradeHistoryError,
    lighterTradeHistoryError,
    tradeHistoryDataRes,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    router,
    lighterTradeHistoryDataRes?.trades,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    lighterState.accounts,
    lighterState.accountIndex,
  ]);
}
