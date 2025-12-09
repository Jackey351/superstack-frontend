import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import {
  FrontendOpenOrdersResponse,
  HistoricalOrdersResponse,
  WebSocketSubscription,
} from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import {
  FilledInPercentageCell,
  FilledInPercentageHeader,
} from '../../cells/FilledInPercentage';
import numbro from 'numbro';
import { TPSLCell, TPSLHeader } from '../../cells/TPSL';
import { useTranslations } from 'next-intl';
import { useEventCallback } from '@/hooks/use-event-callback';

export interface OrderHistoryItem {
  orderId: string;
  chain: string;
  unixTimestamp: number;
  orderType: string;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  amountInNative: string;
  filledSize: string;
  filledInPercentage: number;
  limitPriceInUSD: string;
  reduceOnly: boolean;
  triggerCondition: string;
  tpPriceInUSD: string | undefined;
  slPriceInUSD: string | undefined;
  status: string;
}

const useQueryWalletAndVaultChildOrderHistory = (
  walletAddress?: string,
  vaultChildAddresses?: string[],
  {
    enabled,
  }: {
    enabled?: boolean;
  } = {},
) => {
  const { data, isLoading, error, queries } = useQueries({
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
          // refetch: () => data.forEach((item) => item.refetch()),
        };
      },
      [],
    ),
  });

  const refetch = useEventCallback(() => {
    queries.forEach((item) => item.refetch());
  });

  return useMemo(() => {
    return {
      data,
      isLoading,
      error,
      refetch,
    };
  }, [data, isLoading, error, refetch]);
};

export function usePerpsOrderHistoryTable({
  walletAddress,
  vaultChildAddresses,
  initialEnabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  initialEnabled: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const [orderHistoryData, setOrderHistoryData] =
    useState<HistoricalOrdersResponse>([]);
  const {
    data: orderHistoryDataRes,
    isLoading: orderHistoryLoading,
    error: orderHistoryError,
    refetch: refetchOrderHistory,
  } = useQueryWalletAndVaultChildOrderHistory(
    walletAddress,
    vaultChildAddresses,
    {
      enabled,
    },
  );

  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const subscriptionRef = useRef<WebSocketSubscription>(null);

  const handleOrderHistoryRowClick = useCallback(
    (row: HistoricalOrdersResponse[number]) => {
      const data = getHyperliquidCoinInfo({
        symbol: row.order.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        activeAssetData: undefined,
      });
      router.push(`/perps/${data?.symbol}`);
    },
    [hyperliquidUserData, perpsMarketData, router],
  );
  const orderHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: HistoricalOrdersResponse[number]) => {
          return <DateTimeCell unixTimestamp={row.statusTimestamp / 1000} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (row: HistoricalOrdersResponse[number]) => {
          return new Date(row.statusTimestamp).toISOString();
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => {
          return (
            <BasicTextCell
              align="left"
              className="font-sans text-sm!"
              text={row.order.orderType}
            />
          );
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: HistoricalOrdersResponse[number]) => {
          const data = getHyperliquidCoinInfo({
            symbol: row.order.coin,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList: perpsMarketData,
            activeAssetData: undefined,
          });
          return (
            <TokenNameCell
              symbol={data?.symbol ?? ''}
              displayName={data?.displaySymbol ?? ''}
              isBuy={row.order.side === 'B'}
              usePerpsIcon
              onClick={() => handleOrderHistoryRowClick(row)}
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: HistoricalOrdersResponse[number]) => {
          return row.order.coin ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => {
          let size = numbro(row.order.origSz).format({
            thousandSeparated: true,
          });
          if (
            row.order.isPositionTpsl &&
            Number(row.order.sz) === 0 &&
            Number(row.order.origSz) === 0
          ) {
            size = t('All Position');
          }
          return <BasicTextCell text={size} align="left" />;
        },
      },
      {
        header: <FilledInPercentageHeader align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => (
          <FilledInPercentageCell
            filledInPercentage={
              ((Number(row.order.origSz) - Number(row.order.sz)) /
                Number(row.order.origSz)) *
              100
            }
            align="left"
          />
        ),
        getRawHeader: () => t('Filled'),
        getRawData: (row: HistoricalOrdersResponse[number]) => {
          return (
            ((Number(row.order.origSz) - Number(row.order.sz)) /
              Number(row.order.origSz)) *
              100 +
            '%'
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => {
          return (
            <BasicTextCell
              text={
                row.order.orderType.includes('Market')
                  ? 'Market'
                  : `$${numbro(row.order.limitPx).format({
                      thousandSeparated: true,
                    })}`
              }
              align="left"
              className={
                row.order.orderType.includes('Market')
                  ? 'font-sans text-sm!'
                  : undefined
              }
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => (
          <BasicTextCell
            text={row.order.reduceOnly ? 'Yes' : 'No'}
            className="font-sans text-sm!"
            align="left"
          />
        ),
      },
      {
        header: (
          <BasicTextHeader title={t('Trigger Conditions')} align="left" />
        ),
        cell: (row: HistoricalOrdersResponse[number]) => (
          <BasicTextCell
            text={row.order.triggerCondition}
            className={`font-sans text-sm! ${row.order.triggerCondition === 'N/A' ? 'text-slate-500' : ''}`}
            align="left"
          />
        ),
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => (
          <TPSLCell
            symbol={row.order.coin}
            tpUsd={
              (
                row.order.children.find((i) =>
                  (
                    i as FrontendOpenOrdersResponse[number]
                  )?.orderType?.includes('Take Profit'),
                ) as FrontendOpenOrdersResponse[number] | undefined
              )?.triggerPx
            }
            slUsd={
              (
                row.order.children.find((i) =>
                  (
                    i as FrontendOpenOrdersResponse[number]
                  )?.orderType?.includes('Stop'),
                ) as FrontendOpenOrdersResponse[number] | undefined
              )?.triggerPx
            }
            editable={false}
            align="left"
          />
        ),
        getRawHeader: () => t('TP/SL'),
        getRawData: (row: HistoricalOrdersResponse[number]) => {
          return `${
            (
              row.order.children.find((i) =>
                (i as FrontendOpenOrdersResponse[number])?.orderType?.includes(
                  'Take Profit',
                ),
              ) as FrontendOpenOrdersResponse[number] | undefined
            )?.triggerPx ?? ''
          }/${
            (
              row.order.children.find((i) =>
                (i as FrontendOpenOrdersResponse[number])?.orderType?.includes(
                  'Stop',
                ),
              ) as FrontendOpenOrdersResponse[number] | undefined
            )?.triggerPx ?? ''
          }`;
        },
      },
      {
        header: <BasicTextHeader title={t('Status')} align="left" />,
        cell: (row: HistoricalOrdersResponse[number]) => (
          <BasicTextCell
            text={row.status}
            className="font-sans text-sm! capitalize"
            align="left"
          />
        ),
      },
    ];
  }, [handleOrderHistoryRowClick, hyperliquidUserData, perpsMarketData, t]);

  useEffect(() => {
    if (initialEnabled) {
      setEnabled(true);
    }
  }, [initialEnabled]);
  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    setOrderHistoryData((prev) => {
      const newOrderHistoryData: HistoricalOrdersResponse = [];
      for (const order of orderHistoryDataRes ?? []) {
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
        newOrderHistoryData.push(order);
      }
      if (isEqual(prev, newOrderHistoryData)) {
        return prev;
      }
      return newOrderHistoryData ?? [];
    });
  }, [
    hyperCoreMarketData,
    hyperliquidUserData,
    orderHistoryDataRes,
    perpsMarketData,
  ]);
  useEffect(() => {
    if (!walletAddress) {
      subscriptionRef.current?.unsubscribe();
      return;
    }
    hyperliquidService
      .subscribeToOrderUpdates(walletAddress as Hex, () => {
        if (enabledRef.current) {
          refetchOrderHistory();
        }
      })
      .then((sub) => {
        subscriptionRef.current = sub;
      });
    return () => {
      subscriptionRef.current?.unsubscribe();
    };
  }, [refetchOrderHistory, walletAddress]);

  return {
    orderHistoryColumns,
    orderHistoryData,
    orderHistoryLoading,
    orderHistoryError,
  };
}
