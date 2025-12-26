import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isEqual } from 'lodash-es';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  TradeSideCell,
  TradeSideHeader,
} from '@/components/TradingTables/cells/TradeSide';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '@/components/TradingTables/cells/AmountOrUSDAmount';
import {
  BasicNumberCell,
  BasicNumberHeader,
} from '@/components/TradingTables/cells/BasicNumber';
import {
  BasicTextCell,
  BasicTextHeader,
} from '@/components/TradingTables/cells/BasicText';
import { Button } from '@/components/ui/button';
import { useCancelTwapOrder } from '@/services/OrderService/hooks/order/useCancelTwapOrder';
import { TokenChain } from '@/services/OrderService/types';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import {
  TWAPCountdownCell,
  TWAPCountdownHeader,
} from '../../cells/TWAPCountdown';
import {
  TWAPAveragePriceCell,
  TWAPAveragePriceHeader,
} from '../../cells/TWAPAveragePrice';
import { useTranslations } from 'next-intl';
import { TradingTablesColumn } from '../../context/types';
import {
  HyperliquidUserData,
  useHyperliquidUserData,
} from '@/hooks/use-hyperliquid-user-data';
import { useIsMobile } from '@/hooks/use-mobile';

type TwapStateWithId = HyperliquidUserData['twapStates'][number][1] & {
  twapId: number;
};

export function useTwapActiveTable({
  walletAddress,
  isPerps,
  tradable,
}: {
  walletAddress: string | undefined;
  isPerps: boolean;
  tradable: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [twapActiveData, setTwapActiveData] = useState<TwapStateWithId[]>([]);
  const [cancelLoading, setCancelLoading] = useState<number[]>([]);
  const cancelTwapOrder = useCancelTwapOrder();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();

  const isMobile = useIsMobile();

  const handleCancelOrder = useCallback(
    (order: TwapStateWithId) => async (e: React.MouseEvent<Element>) => {
      e.stopPropagation();
      try {
        setCancelLoading((prev) => [...prev, order.twapId]);
        await cancelTwapOrder(
          (() => {
            if (isPerps) {
              return [
                {
                  tokenId: order.coin,
                  twapId: order.twapId,
                  orderMethod: TokenChain.HyperPerps,
                },
              ] as const;
            }
            return [
              {
                universeName: order.coin,
                twapId: order.twapId,
                orderMethod: TokenChain.HyperCore,
              },
            ] as const;
          })(),
        );
        toast.success(t('Order cancelled'));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'An error occurred');
        console.error(err);
      } finally {
        setCancelLoading((prev) => prev.filter((id) => id !== order.twapId));
      }
    },
    [cancelTwapOrder, isPerps, t],
  );
  const handleCancelAllOrders = useCallback(async () => {
    if (twapActiveData.length === 0) return;
    try {
      setCancelLoading(twapActiveData.map((o) => o.twapId));
      const params = twapActiveData.map((order) => {
        if (isPerps) {
          return {
            tokenId: order.coin,
            twapId: order.twapId,
            orderMethod: TokenChain.HyperPerps,
          } as const;
        }
        return {
          universeName: order.coin,
          twapId: order.twapId,
          orderMethod: TokenChain.HyperCore,
        } as const;
      });
      await cancelTwapOrder(params);
      toast.success(t('Order cancelled'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      console.error(err);
    } finally {
      setCancelLoading([]);
    }
  }, [twapActiveData, cancelTwapOrder, t, isPerps]);

  const getSymbol = useCallback(
    (coin: string) => {
      let symbol = '';
      let imageUrl = '';
      let displaySymbol = '';
      let pairNameForHypercore = '';
      if (isPerps) {
        const data = getHyperliquidCoinInfo({
          symbol: coin,
          chain: TokenChain.HyperPerps,
          perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
          perpsMarketDataList: perpsMarketData,
          hyperCoreMarketData,
          activeAssetData: undefined,
        });
        symbol = data?.symbol ?? '';
        displaySymbol = data?.displaySymbol ?? '';
        imageUrl = data?.imageUrl ?? '';
      } else {
        const data = getHyperliquidCoinInfo({
          universeName: coin,
          chain: TokenChain.HyperCore,
          spotBalances: hyperliquidUserData?.spotBalances ?? [],
          hyperCoreMarketData,
        });
        symbol = data?.displaySymbol ?? '';
        displaySymbol = data?.displaySymbol ?? '';
        imageUrl = data?.imageUrl ?? '';
        pairNameForHypercore = data?.pairNameForHypercore ?? '';
      }
      return { symbol, displaySymbol, imageUrl, pairNameForHypercore };
    },
    [isPerps, hyperliquidUserData, hyperCoreMarketData, perpsMarketData],
  );

  const handleTwapActiveRowClick = useCallback(
    (row: TwapStateWithId) => {
      if (isPerps) {
        router.push(`/perps/${row.coin}`);
      } else {
        router.push(`/hypercore/${getSymbol(row.coin).pairNameForHypercore}`);
      }
    },
    [isPerps, router, getSymbol],
  );
  const twapActiveColumns = useMemo(() => {
    const columns: TradingTablesColumn[] = [
      {
        header: <DateTimeHeader />,
        cell: (row: TwapStateWithId) => (
          <DateTimeCell unixTimestamp={row.timestamp / 1000} />
        ),
        getRawHeader: () => t('Date'),
      },
      {
        header: <TokenNameHeader />,
        cell: (row: TwapStateWithId) => {
          const { symbol, displaySymbol, imageUrl } = getSymbol(row.coin);
          return (
            <TokenNameCell
              displayName={displaySymbol}
              symbol={symbol}
              usePerpsIcon={isPerps}
              imageUrl={imageUrl}
              onClick={() => handleTwapActiveRowClick(row)}
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <TradeSideHeader />,
        cell: (row: TwapStateWithId) => (
          <TradeSideCell isBuy={row.side === 'B'} useLongShort={isPerps} />
        ),
        getRawHeader: () => t('Side'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: TwapStateWithId) => (
          <AmountOrUSDAmountCell
            amountUsd={Number(row.sz)}
            amountNative={Number(row.sz)}
            isBuy={row.side === 'B'}
            align="left"
          />
        ),
        getRawHeader: () => t('Size'),
      },
      {
        header: <BasicNumberHeader title={t('Executed Size')} align="left" />,
        cell: (row: TwapStateWithId) => (
          <BasicNumberCell
            amount={row.executedSz}
            decimalsCount="all"
            align="left"
          />
        ),
      },
      {
        header: <TWAPAveragePriceHeader align="left" />,
        cell: (row: TwapStateWithId) => {
          const { symbol } = getSymbol(row.coin);
          return (
            <TWAPAveragePriceCell
              coin={symbol}
              executedNtl={row.executedNtl}
              executedSz={row.executedSz}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Average Price'),
      },
      {
        header: <TWAPCountdownHeader align="left" />,
        cell: (row: TwapStateWithId) => {
          return (
            <TWAPCountdownCell
              minutes={row.minutes}
              timestamp={row.timestamp}
              shouldCountdown
              align="left"
            />
          );
        },
        getRawHeader: () => t('Running Time / Total'),
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: TwapStateWithId) => (
          <BasicTextCell
            text={row.reduceOnly ? 'Yes' : 'No'}
            align="left"
            className="font-sans text-sm"
          />
        ),
      },
    ];
    if (tradable) {
      columns.push({
        header: (
          <div className="flex items-center justify-start px-3">
            <Button
              variant="destructive"
              className="h-5 rounded-md px-1 py-0 font-sans text-xs"
              onClick={handleCancelAllOrders}
            >
              {t('Terminate All')}
            </Button>
          </div>
        ),
        cell: (row: TwapStateWithId) => (
          <div className="flex items-center justify-start sm:px-3">
            {cancelLoading.some((r) => isEqual(r, row.twapId)) ? (
              <Loader2 className="size-4 animate-spin text-red-500" />
            ) : isMobile ? (
              <Button
                variant="secondary"
                className="h-[30px] rounded-md bg-white/4 px-3 font-sans text-xs text-slate-50"
                onClick={handleCancelOrder(row)}
              >
                {t('Terminate')}
              </Button>
            ) : (
              <Button
                variant="redText"
                className="font-sans text-sm"
                onClick={handleCancelOrder(row)}
              >
                {t('Terminate')}
              </Button>
            )}
          </div>
        ),
      });
    }
    return columns;
  }, [
    cancelLoading,
    getSymbol,
    handleCancelAllOrders,
    handleCancelOrder,
    handleTwapActiveRowClick,
    isMobile,
    isPerps,
    t,
    tradable,
  ]);

  useEffect(() => {
    setTwapActiveData(
      (hyperliquidUserData?.twapStates ?? [])
        .map((i) => ({
          ...i[1],
          twapId: i[0],
        }))
        .filter((i) => {
          if (isPerps) {
            const coinInfo = getHyperliquidCoinInfo({
              symbol: i.coin,
              chain: TokenChain.HyperPerps,
              perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
              perpsMarketDataList: perpsMarketData,
              hyperCoreMarketData,
              activeAssetData: undefined,
            });
            return !!coinInfo;
          }
          const coinInfo = getHyperliquidCoinInfo({
            universeName: i.coin,
            chain: TokenChain.HyperCore,
            spotBalances: hyperliquidUserData?.spotBalances ?? [],
            hyperCoreMarketData,
          });
          return !!coinInfo;
        })
        .sort((a, b) => b.timestamp - a.timestamp),
    );
  }, [hyperCoreMarketData, hyperliquidUserData, isPerps, perpsMarketData]);

  return {
    twapActiveColumns,
    twapActiveData,
    handleCancelAllOrders,
  };
}
