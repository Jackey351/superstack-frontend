import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import { WebSocketSubscription, UserFillsResponse } from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import numbro from 'numbro';
import {
  amountColTypeAtom,
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';
import { PnLCell, PnLHeader } from '../../cells/PnL';
import { useAtom } from 'jotai';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { PerpsTradingTablesSource } from '../../context/types';
import { calculatePnlPercentage } from '@/lib/utils';
import { useEventCallback } from '@/hooks/use-event-callback';

export interface TradeHistoryItem {
  unixTimestamp: number;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  chain: TokenChain;
  amountInNative: string;
  amountInUsd: string;
  priceInUsd: string;
  pnlInUsd: string;
  pnlPercentage: number;
  entryPriceInUSD: string;
  markPriceInUSD: string;
  sizeDecimals: number;
  side: string;
  feeInNative: string | null;
  feeTokenSymbol: string | null;
  isTaker: boolean;
}

const useQueryWalletAndVaultChildTradeHistory = (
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
          refetch: () => queries.forEach((item) => item.refetch()),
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

export function usePerpsTradeHistoryTable({
  walletAddress,
  vaultChildAddresses,
  source,
  initialEnabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  source: PerpsTradingTablesSource;
  initialEnabled: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const [tradeHistoryData, setTradeHistoryData] = useState<UserFillsResponse>(
    [],
  );

  const {
    data: tradeHistoryDataRes,
    isLoading: tradeHistoryLoading,
    error: tradeHistoryError,
    refetch: refetchTradeHistory,
  } = useQueryWalletAndVaultChildTradeHistory(
    walletAddress,
    vaultChildAddresses,
    {
      enabled,
    },
  );
  const subscriptionRef = useRef<WebSocketSubscription>(null);
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const [amountColType] = useAtom(amountColTypeAtom);

  const handleTradeHistoryRowClick = useCallback(
    (row: UserFillsResponse[number]) => {
      router.push(`/perps/${row.coin}`);
    },
    [router],
  );
  const tradeHistoryColumns = useMemo(() => {
    const getSideLabel = (row: UserFillsResponse[number]) => {
      const isLiquidation = 'liquidation' in row && row.liquidation;
      const dir = row.dir;
      if (isLiquidation) {
        return `Market Order Liquidation: ${dir}`;
      }
      return dir;
    };

    const getSideColor = (dir: string) => {
      if (dir.includes('Open Long') || dir.includes('Close Short')) {
        return 'text-green-400';
      }
      return 'text-red-400';
    };

    return [
      {
        header: <DateTimeHeader />,
        cell: (row: UserFillsResponse[number]) => {
          return <DateTimeCell unixTimestamp={row.time / 1000} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (row: UserFillsResponse[number]) => {
          return new Date(row.time).toISOString();
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: UserFillsResponse[number]) => {
          const data = getHyperliquidCoinInfo({
            symbol: row.coin,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList: perpsMarketData,
            activeAssetData: undefined,
          });
          return (
            <TokenNameCell
              symbol={data?.symbol ?? ''}
              displayName={data?.displaySymbol ?? ''}
              isBuy={row.side === 'B'}
              onClick={() => handleTradeHistoryRowClick(row)}
              usePerpsIcon
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: UserFillsResponse[number]) => {
          return row.coin ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Side')} align="left" />,
        cell: (row: UserFillsResponse[number]) => {
          const label = getSideLabel(row);
          return (
            <span
              className={`inline-flex rounded-sm font-sans text-sm ${getSideColor(label)}`}
            >
              {label}
            </span>
          );
        },
        getRawHeader: () => t('Side'),
        getRawData: (row: UserFillsResponse[number]) => getSideLabel(row),
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: UserFillsResponse[number]) => {
          return (
            <BasicTextCell
              text={numbro(row.px).format({
                thousandSeparated: true,
              })}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Price'),
        getRawData: (row: UserFillsResponse[number]) => row.px,
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: UserFillsResponse[number]) => (
          <AmountOrUSDAmountCell
            amountUsd={Number(row.px) * Number(row.sz)}
            amountNative={Number(row.sz)}
            symbol={row.coin}
            align="left"
          />
        ),
        getRawHeader: () => (amountColType === 'usd' ? 'USD' : 'Size'),
        getRawData: (row: UserFillsResponse[number]) => {
          return amountColType === 'usd'
            ? `$${BigNumber(row.px).multipliedBy(row.sz).toFixed(2)}`
            : `${row.sz} ${row.coin}`;
        },
      },
      {
        header: <BasicTextHeader title={t('Value')} align="left" />,
        cell: (row: UserFillsResponse[number]) => {
          const value = BigNumber(row.px).multipliedBy(row.sz);
          return (
            <BasicTextCell
              text={`${numbro(value.toString()).format({
                thousandSeparated: true,
                mantissa: 2,
              })} USDC`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Value'),
        getRawData: (row: UserFillsResponse[number]) => {
          const value = BigNumber(row.px).multipliedBy(row.sz);
          return `${value.toFixed(2)} USDC`;
        },
      },
      {
        header: <BasicTextHeader title={t('Fee')} align="left" />,
        cell: (row: UserFillsResponse[number]) => {
          return (
            <BasicTextCell
              text={`${numbro(row.fee).format({
                thousandSeparated: true,
                mantissa: 2,
              })} ${row.feeToken}`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Fee'),
        getRawData: (row: UserFillsResponse[number]) =>
          `${row.fee} ${row.feeToken}`,
      },
      {
        header: <PnLHeader align="left" title={t('Closed PNL')} />,
        cell: (row: UserFillsResponse[number]) => {
          const pnlUsd = Number(row.closedPnl);
          const pnlPercentage =
            calculatePnlPercentage(pnlUsd, Number(row.px) * Number(row.sz)) *
            100;
          const marketData = perpsMarketData.find(
            (market) => market.name === row.coin,
          );
          return (
            <PnLCell
              shareable={source !== PerpsTradingTablesSource.VaultDetail}
              data={{
                type: 'perp',
                symbol: row.coin,
                entrySide: row.side === 'B' ? 'long' : 'short',
                entryPriceInUSD: Number(row.px),
                markPriceInUSD: Number(marketData?.markPx ?? 0),
                sizeDecimals: marketData?.szDecimals ?? 0,
                pnlInUSD: pnlUsd,
                pnlPercentage,
              }}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Closed PNL'),
        getRawData: (row: UserFillsResponse[number]) => {
          try {
            const pnlUsd = Number(row.closedPnl);
            const initialValue = BigNumber(row.px)
              .multipliedBy(row.sz)
              .minus(pnlUsd);

            if (initialValue.isLessThanOrEqualTo(0)) {
              return '+∞%';
            }
            const pnlPercentage = BigNumber(pnlUsd)
              .dividedBy(initialValue)
              .multipliedBy(100)
              .toFixed(3)
              .toString();
            return `${pnlUsd < 0 ? '-' : pnlUsd > 0 ? '+' : ''}$${Math.abs(pnlUsd)} (${Number(pnlPercentage)}%)`;
          } catch (error) {
            console.error(error);
            return '';
          }
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: UserFillsResponse[number]) => {
          const type = row.crossed ? 'Taker' : 'Maker';
          return (
            <BasicTextCell
              text={type}
              className="font-sans text-sm!"
              align="left"
            />
          );
        },
        getRawHeader: () => t('Type'),
        getRawData: (row: UserFillsResponse[number]) =>
          row.crossed ? 'Taker' : 'Maker',
      },
    ];
  }, [
    amountColType,
    handleTradeHistoryRowClick,
    hyperliquidUserData,
    perpsMarketData,
    source,
    t,
  ]);

  useEffect(() => {
    if (initialEnabled) {
      setEnabled(true);
    }
  }, [initialEnabled]);
  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    setTradeHistoryData((prev) => {
      const newTradeHistoryData: UserFillsResponse = [];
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
        newTradeHistoryData.push(fill);
      }
      if (isEqual(prev, newTradeHistoryData)) {
        return prev;
      }
      return (newTradeHistoryData ?? []).toSorted((a, b) => b.time - a.time);
    });
  }, [
    hyperCoreMarketData,
    hyperliquidUserData,
    perpsMarketData,
    tradeHistoryDataRes,
  ]);
  useEffect(() => {
    if (!walletAddress) {
      subscriptionRef.current?.unsubscribe();
      return;
    }
    hyperliquidService
      .subscribeToOrderUpdates(walletAddress as Hex, () => {
        if (enabledRef.current) {
          refetchTradeHistory();
        }
      })
      .then((sub) => {
        subscriptionRef.current = sub;
      });
    return () => {
      subscriptionRef.current?.unsubscribe();
    };
  }, [refetchTradeHistory, walletAddress]);

  return {
    tradeHistoryColumns,
    tradeHistoryData,
    tradeHistoryLoading,
    tradeHistoryError,
  };
}
