import { fetchPositions } from '@/api/tradeTable';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { isEqual } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { useIsWalletReady } from '../misc/useIsWalletReady';
import BigNumber from 'bignumber.js';
import { formatPerpsSize } from '@/lib/perpsPriceFormatter';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { TokenChain, TokenView } from '@/services/OrderService/types';
import { BASE_TOKEN_HYPER_SPOT_USDC } from '@/services/OrderService/hooks/useToken/baseToken/baseTokenList';
import { HyperliquidSpotBalance } from '@/services/hyperliquid';
import { WebData2Response } from '@nktkas/hyperliquid';
import { LighterPosition } from '@/services/lighter/types';
import { useLighter } from '@/services/lighter';

export interface HyperSpotBalance extends HyperliquidSpotBalance {
  originalTotal: string;
  tokenView: TokenView;
  withdrawable: string;
}

export function usePositions() {
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const lighterState = useLighter();
  const { wallet } = useActiveWallet();
  const isWalletReady = useIsWalletReady();

  const [perpsPositionsData, setPerpsPositionsData] = useState<
    WebData2Response['clearinghouseState']['assetPositions']
  >([]);
  const [hypercorePositionsData, setHypercorePositionsData] = useState<
    HyperSpotBalance[]
  >([]);

  const {
    data: solanaPositionsData,
    isPending: solanaPositionsLoading,
    error: solanaPositionsError,
    refetch: refetchSolanaPositions,
  } = useQuery({
    queryKey: ['positions', { wallet_address: wallet?.solanaAddress ?? '' }],
    queryFn: ({ queryKey: [_, params] }) => fetchPositions(params),
    enabled: !!wallet?.solanaAddress && isWalletReady,
    // refetchInterval: 5000,
  });
  const {
    data: hyperevmPositionsData,
    isPending: hyperevmPositionsLoading,
    error: hyperevmPositionsError,
    refetch: refetchHyperevmPositions,
  } = useQuery({
    queryKey: ['positions', { wallet_address: wallet?.ethereumAddress ?? '' }],
    queryFn: ({ queryKey: [_, params] }) => fetchPositions(params),
    enabled: !!wallet?.ethereumAddress && isWalletReady,
  });

  const lighterPerpsPositionsData = useMemo<LighterPosition[]>(() => {
    return Object.values(
      lighterState.accounts?.[lighterState.accountIndex]?.positions ?? {},
    );
  }, [lighterState.accounts, lighterState.accountIndex]);

  useEffect(() => {
    setPerpsPositionsData((prev) => {
      if (isEqual(prev, hyperliquidUserData?.perpsPositions ?? [])) {
        return prev;
      }
      return hyperliquidUserData?.perpsPositions ?? [];
    });
  }, [hyperliquidUserData?.perpsPositions]);
  useEffect(() => {
    setHypercorePositionsData((prev) => {
      const newHypercorePositions: HyperSpotBalance[] = [];
      for (const balance of hyperliquidUserData?.spotBalances ?? []) {
        if (balance.coin === 'USDC') {
          const originalTotal = BigNumber(balance.total);
          newHypercorePositions.push({
            ...balance,
            total: originalTotal.toString(),
            originalTotal: originalTotal.toString(),
            tokenView: {
              ...BASE_TOKEN_HYPER_SPOT_USDC,
              isTruelyResolved: true,
              balanceInNative: originalTotal.toString(),
              balanceInUSD: originalTotal.toString(),
              currentPriceInUSD: '1',
              hasPosition: originalTotal.isGreaterThan(0),
            },
            withdrawable: originalTotal.minus(balance.hold).toString(),
          });
        }
        const universe = hyperCoreMarketData.universe.find(
          (u) => u.tokens[0] === balance.token,
        );
        const token = getHyperliquidCoinInfo({
          universeName: universe?.name ?? '',
          chain: TokenChain.HyperCore,
          hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotBalances ?? [],
        });
        if (!token) {
          continue;
        }
        const originalTotal = BigNumber(balance.total);
        const formattedTotal = BigNumber(
          formatPerpsSize(originalTotal, token.sizeDecimals),
        );
        if (originalTotal.isGreaterThan(0)) {
          newHypercorePositions.push({
            ...balance,
            total: formattedTotal.toString(),
            originalTotal: originalTotal.toString(),
            tokenView: token,
            withdrawable: originalTotal.minus(balance.hold).toString(),
          });
        }
      }
      if (isEqual(prev, newHypercorePositions)) {
        return prev;
      }
      return newHypercorePositions ?? [];
    });
  }, [hyperCoreMarketData, hyperliquidUserData?.spotBalances]);
  useEffect(() => {
    const handler = () => {
      setTimeout(() => {
        refetchSolanaPositions();
        refetchHyperevmPositions();
      }, 2000);
    };
    window.addEventListener('trade-success', handler);
    return () => {
      window.removeEventListener('trade-success', handler);
    };
  }, [refetchSolanaPositions, refetchHyperevmPositions]);

  return {
    perpsPositionsData: perpsPositionsData ?? [],
    hypercorePositionsData: hypercorePositionsData ?? [],
    solanaPositionsData: solanaPositionsData ?? [],
    hyperevmPositionsData: hyperevmPositionsData ?? [],
    lighterPerpsPositionsData: lighterPerpsPositionsData ?? [],
    solanaPositionsLoading,
    hyperevmPositionsLoading,
    solanaPositionsError,
    hyperevmPositionsError,
  };
}
