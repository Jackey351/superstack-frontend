import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  WebSocketSubscription,
  UserTwapSliceFillsWsEvent,
} from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '@/components/TradingTables/cells/AmountOrUSDAmount';
import {
  BasicNumberCell,
  BasicNumberHeader,
} from '@/components/TradingTables/cells/BasicNumber';
import { TokenChain } from '@/services/OrderService/types';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { Hex } from 'viem';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  PriceOrMarketCapCell,
  PriceOrMarketCapHeader,
} from '../../cells/PriceOrMarketCap';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { uniqBy } from 'lodash-es';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { useEventCallback } from '@/hooks/use-event-callback';

export function useTwapFillHistoryTable({
  walletAddress,
  isPerps,
}: {
  walletAddress: string | undefined;
  isPerps: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [twapFillHistoryData, setTwapFillHistoryData] = useState<
    UserTwapSliceFillsWsEvent['twapSliceFills']
  >([]);
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const subscriptionRef = useRef<WebSocketSubscription | null>(null);
  const twapCreatedToastRef = useRef<string | number | null>(null);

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
        symbol = data?.symbol ?? '';
        displaySymbol = data?.displaySymbol ?? '';
        imageUrl = data?.imageUrl ?? '';
        pairNameForHypercore = data?.pairNameForHypercore ?? '';
      }
      return { symbol, displaySymbol, imageUrl, pairNameForHypercore };
    },
    [isPerps, hyperCoreMarketData, hyperliquidUserData, perpsMarketData],
  );

  const handleTwapFillHistoryRowClick = useCallback(
    (row: UserTwapSliceFillsWsEvent['twapSliceFills'][number]) => {
      if (isPerps) {
        router.push(`/perps/${row.fill.coin}`);
      } else {
        router.push(
          `/hypercore/${getSymbol(row.fill.coin).pairNameForHypercore}`,
        );
      }
    },
    [isPerps, router, getSymbol],
  );
  const twapFillHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: UserTwapSliceFillsWsEvent['twapSliceFills'][number]) => (
          <DateTimeCell unixTimestamp={row.fill.time / 1000} />
        ),
        getRawHeader: () => t('Date'),
      },
      {
        header: <TokenNameHeader />,
        cell: (row: UserTwapSliceFillsWsEvent['twapSliceFills'][number]) => {
          const { symbol, displaySymbol, imageUrl } = getSymbol(row.fill.coin);
          return (
            <TokenNameCell
              symbol={symbol}
              displayName={displaySymbol}
              isBuy={row.fill.side === 'B'}
              usePerpsIcon={isPerps}
              imageUrl={imageUrl}
              onClick={() => handleTwapFillHistoryRowClick(row)}
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: UserTwapSliceFillsWsEvent['twapSliceFills'][number]) => {
          return (
            <AmountOrUSDAmountCell
              amountUsd={Number(row.fill.sz) * Number(row.fill.px)}
              amountNative={Number(row.fill.sz)}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Size'),
      },
      {
        header: (
          <PriceOrMarketCapHeader marketCapAvailable={false} align="left" />
        ),
        cell: (row: UserTwapSliceFillsWsEvent['twapSliceFills'][number]) => (
          <PriceOrMarketCapCell
            priceUsd={Number(row.fill.px)}
            isBuy={row.fill.side === 'B'}
            align="left"
          />
        ),
        getRawHeader: () => t('Price'),
      },
      {
        header: <BasicNumberHeader title={t('Closed PnL')} align="left" />,
        cell: (row: UserTwapSliceFillsWsEvent['twapSliceFills'][number]) => {
          return (
            <BasicNumberCell
              amount={row.fill.closedPnl}
              prefix="$"
              decimalsCount="all"
              align="left"
            />
          );
        },
      },
    ];
  }, [getSymbol, handleTwapFillHistoryRowClick, isPerps, t]);

  const updateNewTwapFillHistoryData = useEventCallback(
    (data: UserTwapSliceFillsWsEvent) => {
      if (data.isSnapshot) {
        setTwapFillHistoryData(
          data.twapSliceFills
            .filter((i) => {
              if (isPerps) {
                return !!getHyperliquidCoinInfo({
                  symbol: i.fill.coin,
                  chain: TokenChain.HyperPerps,
                  perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
                  perpsMarketDataList: perpsMarketData,
                  hyperCoreMarketData,
                  activeAssetData: undefined,
                });
              }
              return !!getHyperliquidCoinInfo({
                universeName: i.fill.coin,
                chain: TokenChain.HyperCore,
                spotBalances: hyperliquidUserData?.spotBalances ?? [],
                hyperCoreMarketData,
              });
            })
            .sort((a, b) => b.fill.time - a.fill.time),
        );
      } else {
        setTwapFillHistoryData((prev) => {
          let newData = [...data.twapSliceFills, ...prev].filter((i) => {
            if (isPerps) {
              return !!getHyperliquidCoinInfo({
                symbol: i.fill.coin,
                chain: TokenChain.HyperPerps,
                perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
                perpsMarketDataList: perpsMarketData,
                hyperCoreMarketData,
                activeAssetData: undefined,
              });
            }
            return !!getHyperliquidCoinInfo({
              universeName: i.fill.coin,
              chain: TokenChain.HyperCore,
              spotBalances: hyperliquidUserData?.spotBalances ?? [],
              hyperCoreMarketData,
            });
          });
          newData = uniqBy(newData, 'fill.time');
          newData = newData.toSorted((a, b) => b.fill.time - a.fill.time);
          return newData;
        });
        //toast when new twap is created
        if (!twapCreatedToastRef.current) {
          twapCreatedToastRef.current = toast.success(t('TWAP_created'), {
            onDismiss: () => {
              twapCreatedToastRef.current = null;
            },
          });
        }
      }
    },
  );

  useEffect(() => {
    if (!walletAddress) return;
    hyperliquidService
      .getSubscriptionClient()
      .userTwapSliceFills(
        {
          user: walletAddress as Hex,
        },
        (data) => {
          updateNewTwapFillHistoryData(data);
        },
      )
      .then((sub) => {
        subscriptionRef.current = sub;
      });
    return () => {
      subscriptionRef.current?.unsubscribe();
    };
  }, [updateNewTwapFillHistoryData, walletAddress]);

  return {
    twapFillHistoryColumns,
    twapFillHistoryData,
  };
}
