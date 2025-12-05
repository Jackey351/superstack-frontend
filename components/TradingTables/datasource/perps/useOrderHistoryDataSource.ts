import { useEventCallback } from '@/hooks/use-event-callback';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import {
  FrontendOpenOrdersResponse,
  HistoricalOrdersResponse,
  WebSocketSubscription,
} from '@nktkas/hyperliquid';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import numbro from 'numbro';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Hex } from 'viem';
import { OrderHistoryItem } from '../../tables/perps/useOrderHistoryTable';

export function useOrderHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const enabledRef = useRef(enabled);
  const { perpsMarketData } = useHyperliquidMarketData();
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
    const orderHistoryData: OrderHistoryItem[] = [];
    for (const order of hyperliquidOrderHistoryData ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: order.order.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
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

    return {
      orderHistoryData: orderHistoryData.sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      isLoading: isHyperliquidOrderHistoryLoading,
      error: hyperliquidOrderHistoryError,
    };
  }, [
    isHyperliquidOrderHistoryLoading,
    hyperliquidOrderHistoryError,
    hyperliquidOrderHistoryData,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    router,
    t,
  ]);
}
