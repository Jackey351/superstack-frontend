import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchTrades } from '@/api/tradeTable';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import { isEqual } from 'lodash-es';
import { useQuery } from '@tanstack/react-query';
// import { createSpotTradesWebsocket } from '@/api/websocket';
import { TradeBook } from '../../tables/spot/useTradesTableColumns';
import { usePathname } from 'next/navigation';
import { uniqBy } from 'lodash-es';
import { hyperliquidService } from '@/services/hyperliquid';
import { WebSocketSubscription } from '@nktkas/hyperliquid';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useTokenMint } from '@/hooks/use-token-mint';

export function useTradesDataSource({
  enabled = true,
}: { enabled?: boolean } = {}) {
  const pathname = usePathname();
  // const { id } = useParams<{ id: string }>();
  const { tokenMint: id } = useTokenMint();
  const { selectedPoolData, spotMetaData } = useSpotMetaData();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { filterData } = useTradeFilter();
  const [hyperliquidTradesLoading, setHyperliquidTradesLoading] =
    useState(false);
  const [hyperliquidTradesError, setHyperliquidTradesError] =
    useState<Error | null>(null);
  const [tradesData, setTradesData] = useState<TradeBook[]>([]);
  const [isTradesPaused, setIsTradesPaused] = useState(false);
  const isPausedRef = useRef(false);
  const pendingUpdatedTrades = useRef<TradeBook[]>([]);
  const isHyperCore = pathname.includes('/hypercore/');

  const { hypercoreUniverseName, displaySymbol } = useMemo(() => {
    const tokenInfo = getHyperliquidCoinInfo({
      pairName: id,
      chain: TokenChain.HyperCore,
      hyperCoreMarketData: hyperCoreMarketData,
      spotBalances: hyperliquidUserData?.spotBalances ?? [],
    });
    return {
      hypercoreUniverseName: tokenInfo?.universeName,
      displaySymbol: tokenInfo?.displaySymbol,
    };
  }, [id, hyperCoreMarketData, hyperliquidUserData?.spotBalances]);

  const filteredTradesData = useMemo(() => {
    return tradesData.filter((trade) => {
      if (filterData.makerAddress) {
        if (trade.makerAddress !== filterData.makerAddress) {
          return false;
        }
      }
      if (filterData.takerAddress) {
        if (trade.takerAddress !== filterData.takerAddress) {
          return false;
        }
      }
      if (filterData.traderAddress) {
        if (trade.traderAddress !== filterData.traderAddress) {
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

  const {
    data: tradesDataRes,
    isLoading: tradesResLoading,
    error: tradesResError,
  } = useQuery({
    queryKey: [
      'spot-trades',
      {
        tokenMint: id,
        pool_address: selectedPoolData?.address ?? '',
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchTrades(params),
    enabled:
      !!id && !!selectedPoolData?.address && !!filterData && !isHyperCore,
  });

  useEffect(() => {
    if (!hypercoreUniverseName || !displaySymbol || !enabled) return;
    setHyperliquidTradesLoading(true);
    let cancelled = false;
    let unsub: WebSocketSubscription | null = null;
    console.log('subscribeToTrades: ', enabled);
    hyperliquidService
      .subscribeToTrades(hypercoreUniverseName, (orderBook) => {
        setTradesData((prev) => {
          let newTrades = [
            ...prev,
            ...pendingUpdatedTrades.current,
            ...orderBook.map((trade) => ({
              tradeId: trade.tid,
              symbol: displaySymbol,
              timestamp: trade.time / 1000,
              isBuy: trade.side === 'B',
              amountInNative: Number(trade.sz),
              amountInUsd: Number(trade.sz) * Number(trade.px),
              priceInUsd: Number(trade.px),
              marketCapInUsd: undefined,
              makerAddress:
                trade.side === 'B' ? trade.users[1] : trade.users[0],
              makerUrl: `https://app.hyperliquid.xyz/explorer/address/${trade.side === 'B' ? trade.users[1] : trade.users[0]}`,
              takerAddress:
                trade.side === 'B' ? trade.users[0] : trade.users[1],
              takerUrl: `https://app.hyperliquid.xyz/explorer/address/${trade.side === 'B' ? trade.users[0] : trade.users[1]}`,
              txHash: trade.hash,
              txUrl: `https://app.hyperliquid.xyz/explorer/tx/${trade.hash}`,
            })),
          ];
          newTrades = uniqBy(newTrades, 'tradeId');
          newTrades = newTrades.sort((a, b) => b.timestamp - a.timestamp);
          if (isPausedRef.current) {
            pendingUpdatedTrades.current = newTrades;
            return prev;
          }
          pendingUpdatedTrades.current = [];
          return newTrades.slice(0, 100);
        });
      })
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          unsub = sub;
        }
        setHyperliquidTradesLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setHyperliquidTradesError(err);
        setHyperliquidTradesLoading(false);
      });

    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, [hypercoreUniverseName, displaySymbol, enabled]);

  // Need backend to support it
  // useEffect(() => {
  //   if (isHyperCore) return;
  //   const subscription = createSpotTradesWebsocket({
  //     tokenMint: id,
  //     poolAddress: selectedPoolData?.address || null,
  //     makerType: filterData.type || null,
  //     minUsdAmount: null,
  //     maxUsdAmount: null,
  //     makerAddress: null,
  //   }).subscribe((event) => {
  //     setTradesData((prev) => {
  //       if (isTradesPaused) return prev;
  //       return [
  //         {
  //           tradeId: event.data.txSig,
  //           symbol: spotMetaData?.symbol ?? '',
  //           timestamp: event.data.timestamp,
  //           isBuy: event.data.isBuy,
  //           amountInNative: event.data.baseUiAmount,
  //           amountInUsd:
  //             Number(event.data.baseUiAmount) * Number(event.data.priceUsd),
  //           priceInUsd: event.data.priceUsd,
  //           marketCapInUsd: event.data.marketCapUsd,
  //           makerAddress: undefined,
  //           makerUrl: undefined,
  //           takerAddress: undefined,
  //           takerUrl: undefined,
  //           traderAddress: event.data.maker,
  //           traderUrl: `https://solscan.io/address/${event.data.maker}`,
  //           txHash: event.data.txSig,
  //           txUrl: `https://solscan.io/tx/${event.data.txSig}`,
  //         },
  //         ...prev,
  //       ];
  //     });
  //   });
  //   return () => {
  //     subscription.unsubscribe();
  //   };
  // }, [
  //   filterData.makerAddress,
  //   filterData.maxUsdAmount,
  //   filterData.minUsdAmount,
  //   filterData.type,
  //   id,
  //   isTradesPaused,
  //   selectedPoolData?.address,
  //   spotMetaData?.symbol,
  //   isHyperCore,
  // ]);

  const handleTradesMouseEnter = useCallback(() => {
    setIsTradesPaused(true);
  }, []);
  const handleTradesMouseLeave = useCallback(() => {
    setIsTradesPaused(false);
  }, []);

  useEffect(() => {
    if (isHyperCore) return;
    if (tradesDataRes) {
      setTradesData((prev) => {
        if (isEqual(prev, tradesDataRes)) return prev;
        if (isTradesPaused) return prev;
        return tradesDataRes.map((trade) => ({
          tradeId: trade.txSig,
          symbol: spotMetaData?.symbol ?? '',
          timestamp: trade.timestamp,
          isBuy: trade.isBuy,
          amountInNative: trade.baseUiAmount,
          amountInUsd: Number(trade.baseUiAmount) * Number(trade.priceUsd),
          priceInUsd: trade.priceUsd,
          marketCapInUsd: trade.marketCapUsd,
          makerAddress: undefined,
          makerUrl: undefined,
          takerAddress: undefined,
          takerUrl: undefined,
          traderAddress: trade.maker,
          traderUrl: `https://solscan.io/address/${trade.maker}`,
          txHash: trade.txSig,
          txUrl: `https://solscan.io/tx/${trade.txSig}`,
        }));
      });
    }
  }, [isHyperCore, isTradesPaused, spotMetaData?.symbol, tradesDataRes]);

  return {
    tradesData: filteredTradesData,
    tradesLoading: tradesResLoading || hyperliquidTradesLoading,
    tradesError: tradesResError || hyperliquidTradesError,
    isTradesPaused,
    handleTradesMouseEnter,
    handleTradesMouseLeave,
  };
}
