import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import {
  WebSocketSubscription,
  UserFundingParameters,
  UserFundingResponse,
  UserFundingsWsEvent,
} from '@nktkas/hyperliquid';
import BigNumber from 'bignumber.js';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Hex } from 'viem';
import { useQueries, useQuery, UseQueryResult } from '@tanstack/react-query';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { FundingHistoryItem } from '../../tables/perps/useFundingHistoryTable';
import { lighterService, useLighter } from '@/services/lighter';
import { useActiveWallet } from '@/context/wallet';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';
import { IS_PROD_UAT_ENV } from '@/constants';

export function useFundingHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const router = useRouter();
  const lighterState = useLighter();
  const { wallet } = useActiveWallet();
  const {
    data: hyperliquidFundingHistoryInitialData,
    isLoading: isHyperliquidFundingHistoryLoading,
    error: hyperliquidFundingHistoryError,
  } = useQueries({
    queries: [walletAddress, ...(vaultChildAddresses ?? [])].map((address) => ({
      queryKey: [
        'user-funding',
        { user: (address ?? '') as Hex, startTime: 0 },
      ],
      queryFn: ({ queryKey: [_, params] }) =>
        hyperliquidService
          .getInfoClient()
          .userFunding(params as UserFundingParameters),
      enabled: !!address && enabled,
      refetchOnWindowFocus: false,
    })),
    combine: useCallback(
      (data: UseQueryResult<UserFundingResponse, Error>[]) => {
        return {
          data: data
            .reduce(
              (acc, item) => acc.concat(item.data ?? []),
              [] as UserFundingResponse,
            )
            .toSorted((a, b) => b.time - a.time),
          isLoading: data.some((item) => item.isLoading),
          error: data.find((item) => item.error)?.error,
        };
      },
      [],
    ),
  });
  const {
    data: lighterFundingHistoryData,
    isLoading: isLighterFundingHistoryLoading,
    error: lighterFundingHistoryError,
  } = useQuery({
    queryKey: [
      'lighter-perps-funding-history',
      { account_index: lighterState.accountIndex, limit: 100 },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      lighterService.getFundingHistory(params),
    enabled:
      !IS_PROD_UAT_ENV &&
      walletAddress === wallet?.ethereumAddress &&
      enabled &&
      !!lighterState.accountIndex,
  });
  const enabledRef = useRef(false);
  const [hyperliquidFundingHistoryData, setHyperliquidFundingHistoryData] =
    useState<UserFundingsWsEvent['fundings'][0][]>([]);
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);
  useEffect(() => {
    if (hyperliquidFundingHistoryInitialData) {
      setHyperliquidFundingHistoryData(
        hyperliquidFundingHistoryInitialData.map((item) => ({
          ...item.delta,
          time: item.time,
        })),
      );
    }
  }, [hyperliquidFundingHistoryInitialData]);
  useEffect(() => {
    if (!walletAddress) return;
    let cancelled = false;
    let unsub: WebSocketSubscription | null = null;
    hyperliquidService.subscriptionClient
      .userFundings({ user: walletAddress as Hex }, (data) => {
        if (enabledRef.current) {
          setHyperliquidFundingHistoryData((prev) => {
            const newData = [...prev];
            data.fundings.forEach((i) => {
              if (
                !newData.find((j) => j.coin === i.coin && j.time === i.time)
              ) {
                newData.push(i);
              }
            });
            return newData;
          });
        }
      })
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          unsub = sub;
        }
      });
    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, [walletAddress]);

  return useMemo(() => {
    const fundingHistoryData: FundingHistoryItem[] = [];
    for (const item of hyperliquidFundingHistoryData) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: item.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      fundingHistoryData.push({
        unixTimestamp: item.time / 1000,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: Number(item.szi) > 0,
        chain: TokenChain.HyperPerps,
        onClick: () => {
          router.push(`/perps/${item.coin}`);
        },
        amountInNative: BigNumber(item.szi).abs().toString(),
        paymentInUsd: Number(item.usdc),
        ratePercentage: Number(item.fundingRate) * 100,
      });
    }
    for (const item of lighterFundingHistoryData?.position_fundings ?? []) {
      const tokenInfo = getLighterCoinInfo({
        marketId: item.market_id,
        chain: TokenChain.LighterPerps,
        perpsMarketsStats: lighterState.perpsMarketsStats,
        perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
        accountData: lighterState.accounts?.[lighterState.accountIndex],
      });
      if (!tokenInfo) {
        continue;
      }
      fundingHistoryData.push({
        unixTimestamp: item.timestamp,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: item.position_side === 'long',
        chain: TokenChain.LighterPerps,
        onClick: () => {
          router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
        },
        amountInNative: BigNumber(item.position_size).abs().toString(),
        paymentInUsd: Number(item.change),
        ratePercentage: Number(item.rate) * 100,
      });
    }
    return {
      fundingHistoryData: fundingHistoryData.sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      isLoading:
        isHyperliquidFundingHistoryLoading || isLighterFundingHistoryLoading,
      error: hyperliquidFundingHistoryError || lighterFundingHistoryError,
    };
  }, [
    hyperliquidFundingHistoryData,
    hyperliquidFundingHistoryError,
    hyperliquidUserData?.perpsPositions,
    isHyperliquidFundingHistoryLoading,
    isLighterFundingHistoryLoading,
    lighterFundingHistoryData?.position_fundings,
    lighterFundingHistoryError,
    lighterState.accountIndex,
    lighterState.accounts,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    perpsMarketData,
    hyperCoreMarketData,
    router,
  ]);
}
