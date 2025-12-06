import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { WebSocketSubscription, TradesWsEvent } from '@nktkas/hyperliquid';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  TradeSideCell,
  TradeSideHeader,
} from '@/components/TradingTables/cells/TradeSide';
import {
  PriceOrMarketCapCell,
  PriceOrMarketCapHeader,
} from '@/components/TradingTables/cells/PriceOrMarketCap';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '@/components/TradingTables/cells/AmountOrUSDAmount';
import {
  WalletAddressCell,
  WalletAddressHeader,
} from '@/components/TradingTables/cells/WalletAddress';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  TransactionHashCell,
  TransactionHashHeader,
} from '../../cells/TransactionHash';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useTranslations } from 'next-intl';
import { uniqBy } from 'lodash-es';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

export function usePerpsTradesTable() {
  const t = useTranslations();
  const pathname = usePathname();
  const { tokenId } = useParsePerpsId();
  const subscription = useRef<WebSocketSubscription | null>(null);
  const [tradesData, setTradesData] = useState<TradesWsEvent>([]);
  const [tradesLoading, setTradesLoading] = useState(false);
  const [tradesError, setTradesError] = useState<string | null>(null);
  const [isTradesPaused, setIsTradesPaused] = useState(false);
  const isPausedRef = useRef(false);
  const pendingUpdatedTrades = useRef<TradesWsEvent>([]);
  const { filterData } = useTradeFilter();
  const filteredTradesData = useMemo(() => {
    return tradesData.filter((trade) => {
      if (filterData.makerAddress) {
        const maker = trade.side === 'B' ? trade.users[1] : trade.users[0];
        if (maker !== filterData.makerAddress) {
          return false;
        }
      }
      if (filterData.takerAddress) {
        const taker = trade.side === 'B' ? trade.users[0] : trade.users[1];
        if (taker !== filterData.takerAddress) {
          return false;
        }
      }
      if (filterData.minUsdAmount) {
        const amountUsd = Number(trade.px) * Number(trade.sz);
        if (amountUsd < Number(filterData.minUsdAmount)) {
          return false;
        }
      }
      if (filterData.maxUsdAmount) {
        const amountUsd = Number(trade.px) * Number(trade.sz);
        if (amountUsd > Number(filterData.maxUsdAmount)) {
          return false;
        }
      }
      return true;
    });
  }, [tradesData, filterData]);

  const handleTradesMouseEnter = useCallback(() => {
    isPausedRef.current = true;
    setIsTradesPaused(true);
  }, []);
  const handleTradesMouseLeave = useCallback(() => {
    isPausedRef.current = false;
    setIsTradesPaused(false);
  }, []);

  const tradesColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Time')} />,
        cell: (row: TradesWsEvent[number]) => (
          <DateTimeCell unixTimestamp={row.time / 1000} format="HH:mm:ss" />
        ),
        getRawHeader: () => t('Time'),
      },
      {
        header: <TradeSideHeader />,
        cell: (row: TradesWsEvent[number]) => (
          <TradeSideCell useLongShort isBuy={row.side === 'B'} />
        ),
        getRawHeader: () => t('Side'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: TradesWsEvent[number]) => (
          <AmountOrUSDAmountCell
            amountUsd={Number(row.px) * Number(row.sz)}
            amountNative={Number(row.sz)}
            isBuy={row.side === 'B'}
            symbol={tokenId ?? ''}
            showProgress
            align="left"
          />
        ),
        getRawHeader: () => t('Size'),
      },
      {
        header: (
          <PriceOrMarketCapHeader marketCapAvailable={false} align="left" />
        ),
        cell: (row: TradesWsEvent[number]) => (
          <PriceOrMarketCapCell
            priceUsd={Number(row.px)}
            isBuy={row.side === 'B'}
            align="left"
          />
        ),
        getRawHeader: () => t('Price'),
      },
      {
        header: <WalletAddressHeader title={t('Maker')} align="left" />,
        cell: (row: TradesWsEvent[number]) => (
          <WalletAddressCell
            filterKey="makerAddress"
            address={row.side === 'B' ? row.users[1] : row.users[0]}
            href={`https://app.hyperliquid.xyz/explorer/address/${row.side === 'B' ? row.users[1] : row.users[0]}`}
            align="left"
          />
        ),
      },
      {
        header: <WalletAddressHeader title={t('Taker')} align="left" />,
        cell: (row: TradesWsEvent[number]) => (
          <WalletAddressCell
            filterKey="takerAddress"
            address={row.side === 'B' ? row.users[0] : row.users[1]}
            href={`https://app.hyperliquid.xyz/explorer/address/${row.side === 'B' ? row.users[0] : row.users[1]}`}
            align="left"
          />
        ),
      },
      {
        header: <TransactionHashHeader align="left" />,
        cell: (row: TradesWsEvent[number]) => (
          <TransactionHashCell
            hash={row.hash}
            href={`https://app.hyperliquid.xyz/explorer/tx/${row.hash}`}
            align="left"
          />
        ),
        getRawHeader: () => t('transaction_hash'),
      },
    ];
  }, [tokenId, t]);

  useEffect(() => {
    if (!tokenId || !pathname.includes('/perps/')) return;
    setTradesLoading(true);
    hyperliquidService
      .subscribeToTrades(decodeURIComponent(tokenId ?? ''), (orderBook) => {
        setTradesData((prev) => {
          let newTrades = [
            ...prev,
            ...pendingUpdatedTrades.current,
            ...orderBook,
          ];
          newTrades = uniqBy(newTrades, 'tid');
          newTrades = newTrades.sort((a, b) => b.time - a.time);
          if (isPausedRef.current) {
            pendingUpdatedTrades.current = newTrades;
            return prev;
          }
          pendingUpdatedTrades.current = [];
          return newTrades.slice(0, 100);
        });
      })
      .then((sub) => {
        subscription.current = sub;
        setTradesLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setTradesError(err);
        setTradesLoading(false);
      });

    return () => {
      subscription.current?.unsubscribe();
    };
  }, [tokenId, pathname]);

  return {
    tradesColumns,
    tradesData: filteredTradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseEnter,
    handleTradesMouseLeave,
  };
}
