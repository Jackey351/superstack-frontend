import { useCallback, useEffect, useMemo, useRef } from 'react';
import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import {
  FrontendOpenOrdersResponse,
  HistoricalOrdersResponse,
  WebSocketSubscription,
} from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import { useQueries, useQuery, UseQueryResult } from '@tanstack/react-query';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import numbro from 'numbro';
import { useTranslations } from 'next-intl';
import { useEventCallback } from '@/hooks/use-event-callback';
import { OrderHistoryItem } from '../../tables/perps/useOrderHistoryTable';
import { lighterService } from '@/services/lighter';
import { useLighter } from '@/services/lighter/useLighter';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';
import {
  getLighterOrderTriggerCondition,
  getLighterOrderType,
  isLighterTPSLOrder,
} from '@/lib/lighterOrders';
import { useActiveWallet } from '@/context/wallet';
import { IS_PROD_UAT_ENV } from '@/constants';

export function useOrderHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const router = useRouter();
  const enabledRef = useRef(enabled);
  const lighterState = useLighter();
  const activeOrders = useMemo(() => {
    return lighterState.accounts?.[lighterState.accountIndex]?.activeOrders;
  }, [lighterState.accounts, lighterState.accountIndex]);
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const {
    data: hyperliquidOrderHistoryData,
    isLoading: isHyperliquidOrderHistoryLoading,
    error: hyperliquidOrderHistoryError,
    queries,
  } = useQueries({
    queries: [walletAddress, ...(vaultChildAddresses ?? [])].map((address) => ({
      queryKey: ['perps-order-history', address as Hex],
      queryFn: ({ queryKey: [, address] }) =>
        hyperliquidService.getHistoricalOrders(address as Hex),
      enabled: !!address && enabled,
      refetchOnWindowFocus: false,
    })),
    combine: useCallback(
      (queries: UseQueryResult<HistoricalOrdersResponse, Error>[]) => {
        return {
          queries,
          data: queries
            .reduce(
              (acc, item) => acc.concat(item.data ?? []),
              [] as HistoricalOrdersResponse,
            )
            .toSorted((a, b) => b.order.timestamp - a.order.timestamp),
          isLoading: queries.some((item) => item.isLoading),
          error: queries.find((item) => item.error)?.error,
        };
      },
      [],
    ),
  });

  const {
    data: lighterOrderHistoryData,
    isLoading: isLighterOrderHistoryLoading,
    error: lighterOrderHistoryError,
    refetch: refetchLighterOrderHistory,
  } = useQuery({
    queryKey: [
      'lighter-perps-order-history',
      { account_index: lighterState.accountIndex, limit: 100 },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      lighterService.getOrderHistory(params),
    enabled:
      !IS_PROD_UAT_ENV &&
      walletAddress === wallet?.ethereumAddress &&
      enabled &&
      !!lighterState.accountIndex,
  });

  const refetch = useEventCallback(() => {
    queries.forEach((item) => item.refetch());
  });
  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    if (!IS_PROD_UAT_ENV && enabled) {
      refetchLighterOrderHistory();
    }
  }, [enabled, activeOrders, refetchLighterOrderHistory]);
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
    const orderHistoryData: OrderHistoryItem[] = [];
    for (const order of hyperliquidOrderHistoryData ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: order.order.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      orderHistoryData.push({
        orderId: String(order.order.oid),
        chain: TokenChain.HyperPerps,
        unixTimestamp: order.statusTimestamp / 1000,
        orderType: order.order.orderType,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: order.order.side === 'B',
        onClick: () => {
          router.push(`/perps/${order.order.coin}`);
        },
        amountInNative: (() => {
          let size = numbro(order.order.origSz).format({
            thousandSeparated: true,
          });
          if (
            order.order.isPositionTpsl &&
            Number(order.order.sz) === 0 &&
            Number(order.order.origSz) === 0
          ) {
            size = t('All Position');
          }
          return size;
        })(),
        filledSize: (() => {
          return numbro(
            Number(order.order.origSz) - Number(order.order.sz),
          ).format({
            thousandSeparated: true,
          });
        })(),
        filledInPercentage:
          ((Number(order.order.origSz) - Number(order.order.sz)) /
            Number(order.order.origSz)) *
          100,
        limitPriceInUSD: (() => {
          return order.order.orderType.includes('Market')
            ? 'Market'
            : `$${numbro(order.order.limitPx).format({
                thousandSeparated: true,
              })}`;
        })(),
        reduceOnly: order.order.reduceOnly,
        triggerCondition: order.order.triggerCondition,
        tpPriceInUSD: (
          order.order.children.find((i) =>
            (i as FrontendOpenOrdersResponse[number]).orderType.includes(
              'Take Profit',
            ),
          ) as FrontendOpenOrdersResponse[number] | undefined
        )?.triggerPx,
        slPriceInUSD: (
          order.order.children.find((i) =>
            (i as FrontendOpenOrdersResponse[number]).orderType.includes(
              'Stop Loss',
            ),
          ) as FrontendOpenOrdersResponse[number] | undefined
        )?.triggerPx,
        status: order.status,
      });
    }
    const lighterOrderHistory = lighterOrderHistoryData?.orders ?? [];
    for (const order of lighterOrderHistory) {
      const tokenInfo = getLighterCoinInfo({
        marketId: order.market_index,
        chain: TokenChain.LighterPerps,
        perpsMarketsStats: lighterState.perpsMarketsStats,
        perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
        accountData: lighterState.accounts?.[lighterState.accountIndex],
      });
      if (!tokenInfo) {
        continue;
      }
      orderHistoryData.push({
        orderId: String(order.order_id),
        chain: TokenChain.LighterPerps,
        unixTimestamp: order.created_at,
        orderType: getLighterOrderType(order),
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: !order.is_ask,
        onClick: () => {
          router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
        },
        amountInNative: order.initial_base_amount,
        limitPriceInUSD: order.price,
        reduceOnly: order.reduce_only,
        filledSize: order.filled_base_amount,
        filledInPercentage:
          (Number(order.filled_base_amount) /
            Number(order.initial_base_amount)) *
          100,
        triggerCondition: getLighterOrderTriggerCondition(order, t),
        tpPriceInUSD: isLighterTPSLOrder(order)
          ? undefined
          : lighterOrderHistory.find(
              (i) =>
                i.type === 'take-profit' &&
                i.parent_order_id === order.order_id,
            )?.trigger_price,
        slPriceInUSD: isLighterTPSLOrder(order)
          ? undefined
          : lighterOrderHistory.find(
              (i) =>
                i.type === 'stop-loss' && i.parent_order_id === order.order_id,
            )?.trigger_price,
        status: order.status,
      });
    }
    return {
      orderHistoryData: orderHistoryData.sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      isLoading:
        isHyperliquidOrderHistoryLoading || isLighterOrderHistoryLoading,
      error: hyperliquidOrderHistoryError || lighterOrderHistoryError,
    };
  }, [
    lighterOrderHistoryData?.orders,
    isHyperliquidOrderHistoryLoading,
    isLighterOrderHistoryLoading,
    hyperliquidOrderHistoryError,
    lighterOrderHistoryError,
    hyperliquidOrderHistoryData,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    hyperCoreMarketData,
    router,
    t,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    lighterState.accounts,
    lighterState.accountIndex,
  ]);
}
