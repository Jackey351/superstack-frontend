import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  WebSocketSubscription,
  TwapHistoryResponse,
  UserTwapHistoryWsEvent,
} from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  BasicNumberCell,
  BasicNumberHeader,
} from '@/components/TradingTables/cells/BasicNumber';
import {
  BasicTextCell,
  BasicTextHeader,
} from '@/components/TradingTables/cells/BasicText';
import { TokenChain } from '@/services/OrderService/types';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import {
  TWAPCountdownCell,
  TWAPCountdownHeader,
} from '../../cells/TWAPCountdown';
import { Hex } from 'viem';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  TWAPAveragePriceCell,
  TWAPAveragePriceHeader,
} from '../../cells/TWAPAveragePrice';
import { AmountNativeCell, AmountNativeHeader } from '../../cells/AmountNative';
import { useTranslations } from 'next-intl';
import { uniqBy } from 'lodash-es';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { useEventCallback } from '@/hooks/use-event-callback';

export function useTwapHistoryTable({
  walletAddress,
  isPerps,
}: {
  walletAddress: string | undefined;
  isPerps: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [twapHistoryData, setTwapHistoryData] = useState<TwapHistoryResponse>(
    [],
  );
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const subscriptionRef = useRef<WebSocketSubscription | null>(null);

  const getSymbol = useCallback(
    (coin: string) => {
      let symbol = '';
      let displaySymbol = '';
      let imageUrl = '';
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
          hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotBalances ?? [],
        });
        symbol = data?.displaySymbol ?? '';
        displaySymbol = data?.displaySymbol ?? '';
        imageUrl = data?.imageUrl ?? '';
        pairNameForHypercore = data?.pairNameForHypercore ?? '';
      }
      return { symbol, displaySymbol, imageUrl, pairNameForHypercore };
    },
    [isPerps, hyperCoreMarketData, hyperliquidUserData, perpsMarketData],
  );

  const handleTwapHistoryRowClick = useCallback(
    (row: TwapHistoryResponse[number]) => {
      if (isPerps) {
        router.push(`/perps/${row.state.coin}`);
      } else {
        router.push(
          `/hypercore/${getSymbol(row.state.coin).pairNameForHypercore}`,
        );
      }
    },
    [isPerps, router, getSymbol],
  );
  const twapHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: TwapHistoryResponse[number]) => (
          <DateTimeCell unixTimestamp={row.time} />
        ),
        getRawHeader: () => t('Time'),
      },
      {
        header: <TokenNameHeader />,
        cell: (row: TwapHistoryResponse[number]) => {
          const { symbol, displaySymbol, imageUrl } = getSymbol(row.state.coin);
          return (
            <TokenNameCell
              symbol={symbol}
              displayName={displaySymbol}
              isBuy={row.state.side === 'B'}
              usePerpsIcon={isPerps}
              imageUrl={imageUrl}
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <AmountNativeHeader title={t('Total Size')} align="left" />,
        cell: (row: TwapHistoryResponse[number]) => {
          const { symbol } = getSymbol(row.state.coin);
          return (
            <AmountNativeCell
              amount={Number(row.state.sz)}
              isBuy={row.state.side === 'B'}
              symbol={symbol}
              align="left"
            />
          );
        },
      },
      {
        header: <BasicNumberHeader title={t('Executed Size')} align="left" />,
        cell: (row: TwapHistoryResponse[number]) => {
          const { symbol } = getSymbol(row.state.coin);
          return Number(row.state.executedNtl) === 0 ? (
            <BasicTextCell text="-" align="left" />
          ) : (
            <BasicNumberCell
              amount={row.state.executedSz}
              decimalsCount="all"
              suffix={` ${symbol}`}
              align="left"
            />
          );
        },
      },
      {
        header: <TWAPAveragePriceHeader align="left" />,
        cell: (row: TwapHistoryResponse[number]) => {
          const { symbol } = getSymbol(row.state.coin);
          return (
            <TWAPAveragePriceCell
              coin={symbol}
              executedNtl={row.state.executedNtl}
              executedSz={row.state.executedSz}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Average Price'),
      },
      {
        header: <TWAPCountdownHeader title={t('Total Runtime')} align="left" />,
        cell: (row: TwapHistoryResponse[number]) => {
          return (
            <TWAPCountdownCell
              minutes={row.state.minutes}
              timestamp={row.state.timestamp}
              shouldCountdown={false}
              align="left"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: TwapHistoryResponse[number]) => (
          <BasicTextCell
            text={row.state.reduceOnly ? 'Yes' : 'No'}
            align="left"
            className="font-sans text-sm"
          />
        ),
      },
      {
        header: <BasicTextHeader title={t('Randomize')} align="left" />,
        cell: (row: TwapHistoryResponse[number]) => (
          <BasicTextCell
            text={row.state.randomize ? 'Yes' : 'No'}
            align="left"
            className="font-sans text-sm"
          />
        ),
      },
      {
        header: <BasicTextHeader title={t('Status')} align="left" />,
        cell: (row: TwapHistoryResponse[number]) => (
          <BasicTextCell
            text={row.status.status}
            className="font-sans text-sm capitalize"
            align="left"
          />
        ),
      },
    ];
  }, [getSymbol, isPerps, t]);

  const updateNewTwapHistoryData = useEventCallback(
    (data: UserTwapHistoryWsEvent) => {
      if (data.isSnapshot) {
        setTwapHistoryData(
          data.history
            .filter((i) => {
              if (isPerps) {
                return !!getHyperliquidCoinInfo({
                  symbol: i.state.coin,
                  chain: TokenChain.HyperPerps,
                  perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
                  perpsMarketDataList: perpsMarketData,
                  hyperCoreMarketData,
                  activeAssetData: undefined,
                });
              }
              return !!getHyperliquidCoinInfo({
                universeName: i.state.coin,
                chain: TokenChain.HyperCore,
                spotBalances: hyperliquidUserData?.spotBalances ?? [],
                hyperCoreMarketData,
              });
            })
            .sort((a, b) => b.time - a.time),
        );
      } else {
        setTwapHistoryData((prev) => {
          let newData = [...data.history, ...prev];
          newData = uniqBy(newData, 'time');
          newData = newData
            .toSorted((a, b) => b.time - a.time)
            .filter((i) => {
              if (isPerps) {
                return !!getHyperliquidCoinInfo({
                  symbol: i.state.coin,
                  chain: TokenChain.HyperPerps,
                  perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
                  perpsMarketDataList: perpsMarketData,
                  hyperCoreMarketData,
                  activeAssetData: undefined,
                });
              }
              return !!getHyperliquidCoinInfo({
                universeName: i.state.coin,
                chain: TokenChain.HyperCore,
                spotBalances: hyperliquidUserData?.spotBalances ?? [],
                hyperCoreMarketData,
              });
            });
          return newData;
        });
      }
    },
  );

  useEffect(() => {
    if (!walletAddress) return;
    hyperliquidService
      .getSubscriptionClient()
      .userTwapHistory(
        {
          user: walletAddress as Hex,
        },
        (data) => {
          updateNewTwapHistoryData(data);
        },
      )
      .then((sub) => {
        subscriptionRef.current = sub;
      });
    return () => {
      subscriptionRef.current?.unsubscribe();
    };
  }, [walletAddress, updateNewTwapHistoryData]);

  return {
    twapHistoryColumns,
    twapHistoryData,
    handleTwapHistoryRowClick,
  };
}
