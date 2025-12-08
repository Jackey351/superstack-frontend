import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { WebSocketSubscription } from '@nktkas/hyperliquid';
import { hyperliquidService } from '@/services/hyperliquid';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { uniqBy } from 'lodash-es';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { TokenChain } from '@/services/OrderService/types';
import { TradeItem } from '../../tables/perps/useTradesTable';
import { useSelectedMarket } from '@/components/TradingPage/store/perps/useSelectedMarket';

export function useTradesDataSource({ enabled = true }: { enabled: boolean }) {
  const pathname = usePathname();
  const { selectedMarket } = useSelectedMarket();
  const selectedMarketRef = useRef(selectedMarket);
  const { tokenId } = useParsePerpsId();
  const [tradesData, setTradesData] = useState<TradeItem[]>([]);
  const [tradesLoading, setTradesLoading] = useState(false);
  const [tradesError, setTradesError] = useState<string | null>(null);
  const [isTradesPaused, setIsTradesPaused] = useState(false);
  const isPausedRef = useRef(false);
  const pendingUpdatedTrades = useRef<TradeItem[]>([]);
  const { filterData } = useTradeFilter();
  const filteredTradesData = useMemo(() => {
    return tradesData.filter((trade) => {
      if (filterData.makerAddress) {
        const maker = trade.makerAddress;
        if (maker !== filterData.makerAddress) {
          return false;
        }
      }
      if (filterData.takerAddress) {
        const taker = trade.takerAddress;
        if (taker !== filterData.takerAddress) {
          return false;
        }
      }
      if (filterData.minUsdAmount) {
        const amountUsd = Number(trade.amountInUsd);
        if (amountUsd < Number(filterData.minUsdAmount)) {
          return false;
        }
      }
      if (filterData.maxUsdAmount) {
        const amountUsd = Number(trade.amountInUsd);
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

  useEffect(() => {
    selectedMarketRef.current = selectedMarket;
  }, [selectedMarket]);
  useEffect(() => {
    if (
      !tokenId ||
      !pathname.includes('/perps/') ||
      selectedMarket !== 'Lighter'
    ) {
      return;
    }
    setTradesData((prev) => {
      let newTrades = [...prev, ...pendingUpdatedTrades.current];
      newTrades = uniqBy(newTrades, 'id');
      newTrades = newTrades.sort((a, b) => b.unixTimestamp - a.unixTimestamp);
      if (isPausedRef.current) {
        pendingUpdatedTrades.current = newTrades;
        return prev;
      }
      pendingUpdatedTrades.current = [];
      return newTrades.slice(0, 30);
    });
  }, [pathname, selectedMarket, tokenId]);
  useEffect(() => {
    if (!tokenId || !pathname.includes('/perps/') || !enabled) return;
    setTradesLoading(true);
    let cancelled = false;
    let unsub: WebSocketSubscription | undefined = undefined;
    hyperliquidService
      .subscribeToTrades(decodeURIComponent(tokenId ?? ''), (orderBook) => {
        if (selectedMarketRef.current !== 'Hyperliquid') {
          return;
        }
        setTradesData((prev) => {
          let newTrades = [
            ...prev,
            ...pendingUpdatedTrades.current,
            ...orderBook.map((trade) => {
              const makerAddress =
                trade.side === 'B' ? trade.users[1] : trade.users[0];
              const takerAddress =
                trade.side === 'B' ? trade.users[0] : trade.users[1];
              return {
                id: trade.tid,
                unixTimestamp: trade.time / 1000,
                symbol: tokenId ?? '',
                displayName: tokenId ?? '',
                isLong: trade.side === 'B',
                chain: TokenChain.HyperPerps,
                amountInNative: Number(trade.sz),
                amountInUsd: Number(trade.sz) * Number(trade.px),
                priceInUsd: Number(trade.px),
                makerAddress,
                takerAddress,
                makerUrl: `https://app.hyperliquid.xyz/explorer/address/${makerAddress}`,
                takerUrl: `https://app.hyperliquid.xyz/explorer/address/${takerAddress}`,
                txHash: trade.hash,
                txUrl: `https://app.hyperliquid.xyz/explorer/tx/${trade.hash}`,
              };
            }),
          ];
          newTrades = uniqBy(newTrades, 'id');
          newTrades = newTrades.sort(
            (a, b) => b.unixTimestamp - a.unixTimestamp,
          );
          if (isPausedRef.current) {
            pendingUpdatedTrades.current = newTrades;
            return prev;
          }
          pendingUpdatedTrades.current = [];
          return newTrades.slice(0, 30);
        });
      })
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          unsub = sub;
        }
        setTradesLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setTradesError(err);
        setTradesLoading(false);
      });

    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, [tokenId, pathname, enabled]);

  return useMemo(() => {
    return {
      tradesData: filteredTradesData,
      tradesLoading,
      tradesError,
      isTradesPaused,
      handleTradesMouseEnter,
      handleTradesMouseLeave,
    };
  }, [
    filteredTradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseEnter,
    handleTradesMouseLeave,
  ]);
}
