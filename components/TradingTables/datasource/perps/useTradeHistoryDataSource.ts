import { useCallback, useEffect, useMemo, useRef } from 'react';
import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import { WebSocketSubscription, UserFillsResponse } from '@nktkas/hyperliquid';
import { useRouter } from 'next/navigation';
import { useQueries, useQuery, UseQueryResult } from '@tanstack/react-query';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useEventCallback } from '@/hooks/use-event-callback';
import { TradeHistoryItem } from '../../tables/perps/useTradeHistoryTable';
import { IS_PROD_UAT_ENV, USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';
import { lighterService } from '@/services/lighter';
import { useActiveWallet } from '@/context/wallet';
import { useLighter } from '@/services/lighter/useLighter';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';
import { LighterTrade } from '@/services/lighter/types';

export function useTradeHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const { wallet } = useActiveWallet();
  const lighterState = useLighter();
  const activeOrders = useMemo(() => {
    return lighterState.accounts?.[lighterState.accountIndex]?.activeOrders;
  }, [lighterState.accounts, lighterState.accountIndex]);
  const router = useRouter();
  const enabledRef = useRef(enabled);
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const {
    data: tradeHistoryDataRes,
    isLoading: isTradeHistoryLoading,
    error: tradeHistoryError,
    queries,
  } = useQueries({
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
        };
      },
      [],
    ),
  });
  const {
    data: lighterTradeHistoryDataRes,
    isLoading: isLighterTradeHistoryLoading,
    error: lighterTradeHistoryError,
    refetch: refetchLighterTradeHistory,
  } = useQuery({
    queryKey: [
      'lighter-perps-trade-history',
      { account_index: lighterState.accountIndex, limit: 100 },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      lighterService.getTradeHistory(params),
    enabled:
      !IS_PROD_UAT_ENV &&
      walletAddress === wallet?.ethereumAddress &&
      enabled &&
      !!lighterState.accountIndex,
    refetchOnWindowFocus: false,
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
    if (!IS_PROD_UAT_ENV && enabled) {
      refetchLighterTradeHistory();
    }
  }, [enabled, refetchLighterTradeHistory, activeOrders]);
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
    const tradeHistoryData: TradeHistoryItem[] = [];
    for (const fill of tradeHistoryDataRes ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: fill.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      tradeHistoryData.push({
        unixTimestamp: fill.time / 1000,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: fill.side === 'B',
        onClick: () => {
          router.push(`/perps/${fill.coin}`);
        },
        chain: TokenChain.HyperPerps,
        amountInNative: fill.sz,
        amountInUsd: (Number(fill.sz) * Number(fill.px)).toFixed(USD_DECIMALS),
        priceInUsd: fill.px,
        pnlInUsd: fill.closedPnl,
        pnlPercentage: BigNumber(fill.closedPnl)
          .dividedBy(Number(fill.sz) * Number(fill.px))
          .multipliedBy(100)
          .toNumber(),
        entryPriceInUSD: fill.px,
        markPriceInUSD:
          perpsMarketData.find((market) => market.name === fill.coin)?.markPx ??
          '0',
        sizeDecimals: tokenInfo.sizeDecimals,
        side: (() => {
          const isLiquidation = 'liquidation' in fill && fill.liquidation;
          const dir = fill.dir;
          if (isLiquidation) {
            return `Market Order Liquidation: ${dir}`;
          }
          return dir;
        })(),
        feeInNative: fill.fee,
        feeTokenSymbol: fill.feeToken,
        isTaker: fill.crossed,
      });
    }
    for (const trade of lighterTradeHistoryDataRes?.trades ?? []) {
      console.log(
        'lighterTradeHistoryDataRes?.trades: ',
        lighterTradeHistoryDataRes?.trades,
      );
      const tokenInfo = getLighterCoinInfo({
        marketId: trade.market_id,
        chain: TokenChain.LighterPerps,
        perpsMarketsStats: lighterState.perpsMarketsStats,
        perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
        accountData: lighterState.accounts?.[lighterState.accountIndex],
      });
      if (!tokenInfo) {
        continue;
      }
      const calculateTradeMetrics = (
        trade: LighterTrade,
        accountId: number,
      ) => {
        const MIN_TIMESTAMP = 1746123e6;
        const isAsk = trade.ask_account_id === accountId,
          isMaker = isAsk === trade.is_maker_ask,
          entryQuoteBefore = isMaker
            ? trade.maker_entry_quote_before
            : trade.taker_entry_quote_before,
          positionSizeBefore = isMaker
            ? trade.maker_position_size_before
            : trade.taker_position_size_before,
          initialMarginFractionBefore = isMaker
            ? trade.maker_initial_margin_fraction_before
            : trade.taker_initial_margin_fraction_before;
        if (
          !positionSizeBefore ||
          !entryQuoteBefore ||
          trade.timestamp < MIN_TIMESTAMP
        )
          return {
            isAsk,
            isMaker,
            isClosing: null,
            isChangingSide: null,
            closedPnl: null,
            closedSize: null,
            closedPnlGainLoss: null,
            avgEntryPrice: null,
            initialMarginFraction: null,
          };
        const entryQuote = Number(entryQuoteBefore),
          positionSize = Number(positionSizeBefore),
          absPositionSize = Math.abs(positionSize),
          avgEntryPrice = entryQuote / absPositionSize,
          isClosing =
            (positionSize > 0 && isAsk) || (positionSize < 0 && !isAsk),
          isChangingSide = isClosing && Number(trade.size) > absPositionSize;
        console.log('entryQuote: ', entryQuote);
        console.log('positionSize: ', positionSize);
        console.log('absPositionSize: ', absPositionSize);
        console.log('avgEntryPrice: ', avgEntryPrice);
        console.log('isClosing: ', isClosing);
        console.log('isChangingSide: ', isChangingSide);
        if (!isClosing)
          return {
            isAsk,
            isMaker,
            isClosing,
            isChangingSide,
            closedPnl: null,
            closedSize: null,
            closedPnlGainLoss: null,
            avgEntryPrice,
            initialMarginFraction: initialMarginFractionBefore ?? null,
          };
        const divide = (numerator: number, denominator: number) =>
          numerator / denominator;
        const BASIS_POINTS_DIVISOR = 1e4;
        const toBasisPoints = (value: number) => value / BASIS_POINTS_DIVISOR;
        const calculateMarginAmount = (
          size: number,
          price: number,
          marginFraction: number,
        ) => size * price * toBasisPoints(marginFraction);
        const isLong = positionSize > 0,
          price =
            trade.type === 'deleverage'
              ? Number(trade.usd_amount) / Number(trade.size)
              : Number(trade.price),
          closedSize = isChangingSide ? absPositionSize : Number(trade.size),
          closedPnl = (price - avgEntryPrice) * closedSize * (isLong ? 1 : -1),
          closedPnlGainLoss = initialMarginFractionBefore
            ? divide(
                closedPnl,
                calculateMarginAmount(
                  closedSize,
                  avgEntryPrice,
                  initialMarginFractionBefore,
                ),
              )
            : null;
        console.log('closedPnl: ', closedPnl);
        console.log('closedPnlGainLoss: ', closedPnlGainLoss);
        console.log('price: ', price);
        console.log('avgEntryPrice: ', avgEntryPrice);
        console.log('closedSize: ', closedSize);

        return {
          isAsk: isAsk,
          isMaker: isMaker,
          isClosing: isClosing,
          isChangingSide: isChangingSide,
          closedSize: closedSize,
          closedPnl: closedPnl,
          closedPnlGainLoss: closedPnlGainLoss,
          avgEntryPrice: avgEntryPrice,
          initialMarginFraction: initialMarginFractionBefore ?? null,
        };
      };
      const {
        isAsk,
        isClosing,
        isChangingSide,
        closedPnl,
        closedPnlGainLoss,
        avgEntryPrice,
      } = calculateTradeMetrics(trade, lighterState.accountIndex);
      const getTradeSideLabel = ({
        isShort,
        isSpot,
        isClosing,
        isChangingSide,
      }: {
        isShort: boolean;
        isSpot: boolean;
        isClosing: boolean;
        isChangingSide: boolean;
      }) =>
        isSpot
          ? isShort
            ? 'Sell'
            : 'Buy'
          : isChangingSide
            ? isShort
              ? 'Change Short'
              : 'Change Long'
            : isClosing
              ? isShort
                ? 'Close Long'
                : 'Close Short'
              : isShort
                ? 'Open Short'
                : 'Open Long';
      const marketInfo = lighterState.perpsOrderBookMetas?.[tokenInfo.symbol];
      const roundToDecimals = (value: number, decimals: number) =>
        Math.floor((Number(value) + 0.1 * 10 ** -decimals) * 10 ** decimals);
      const isMaker = (trade: LighterTrade, accountId: number) =>
        (trade.ask_account_id === accountId) === trade.is_maker_ask;
      const MICRO_UNIT_DIVISOR = 1e6;
      const fromMicroUnits = (value: string | number) =>
        Number(value) / MICRO_UNIT_DIVISOR;
      const isMakerForTrade = isMaker(trade, lighterState.accountIndex);
      const feeInMicroUnits = isMakerForTrade
        ? marketInfo?.maker_fee
        : marketInfo?.taker_fee;
      const feeInNative =
        feeInMicroUnits && marketInfo
          ? roundToDecimals(
              trade.type === 'deleverage'
                ? Number(trade.usd_amount)
                : Number(trade.size),
              6,
            ) *
            roundToDecimals(fromMicroUnits(Number(feeInMicroUnits)), 6) *
            1e-12
          : null;
      tradeHistoryData.push({
        unixTimestamp: trade.timestamp / 1000,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: !trade.is_maker_ask,
        onClick: () => {
          router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
        },
        chain: TokenChain.LighterPerps,
        amountInNative: trade.size,
        amountInUsd:
          trade.type === 'deleverage'
            ? trade.usd_amount
            : BigNumber(trade.size)
                .multipliedBy(trade.price)
                .toFixed(USD_DECIMALS),
        priceInUsd:
          trade.type === 'deleverage'
            ? String(Number(trade.usd_amount) / Number(trade.size))
            : trade.price,
        pnlInUsd: closedPnl !== null ? String(closedPnl) : '0',
        pnlPercentage:
          closedPnlGainLoss !== null ? Number(closedPnlGainLoss * 100) : 0,
        entryPriceInUSD:
          avgEntryPrice !== null ? String(avgEntryPrice) : trade.price,
        markPriceInUSD: tokenInfo.currentPriceInUSD,
        sizeDecimals: tokenInfo.sizeDecimals,
        side: getTradeSideLabel({
          isShort: isAsk,
          isSpot: false,
          isClosing: isClosing ?? false,
          isChangingSide: isChangingSide ?? false,
        }),
        feeInNative: feeInNative !== null ? String(feeInNative) : null,
        feeTokenSymbol: 'USDC',
        isTaker: !isMakerForTrade,
      });
    }
    return {
      tradeHistoryData: tradeHistoryData.sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      isLoading: isTradeHistoryLoading || isLighterTradeHistoryLoading,
      error: tradeHistoryError || lighterTradeHistoryError,
    };
  }, [
    isTradeHistoryLoading,
    isLighterTradeHistoryLoading,
    tradeHistoryError,
    lighterTradeHistoryError,
    tradeHistoryDataRes,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    hyperCoreMarketData,
    router,
    lighterTradeHistoryDataRes?.trades,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    lighterState.accounts,
    lighterState.accountIndex,
  ]);
}
