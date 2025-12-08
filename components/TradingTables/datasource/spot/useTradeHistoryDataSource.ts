import { fetchTradeHistory } from '@/api/tradeTable';
import { useIsWalletReady } from '@/context/misc/useIsWalletReady';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { WebSocketSubscription } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { isEqual } from 'lodash-es';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Hex } from 'viem';
import { TradeHistoryItem } from '../../tables/spot/useTradeHistoryTableColumns';

export function useTradeHistoryDataSource({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  enabled = true,
}: { enabled?: boolean } = {}) {
  const { wallet } = useActiveWallet();
  const isWalletReady = useIsWalletReady();
  const [tradeHistoryData, setTradeHistoryData] = useState<TradeHistoryItem[]>(
    [],
  );
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();

  const {
    data: hypercoreTradeHistoryDataRes,
    isLoading: hypercoreTradeHistoryLoading,
    error: hypercoreTradeHistoryError,
    refetch: refetchHypercoreTradeHistory,
  } = useQuery({
    queryKey: ['perps-fills', wallet?.ethereumAddress as Hex],
    queryFn: ({ queryKey: [, address] }) =>
      hyperliquidService.getUserFillsByTime(address, 0),
    enabled: !!wallet?.ethereumAddress && isWalletReady,
  });

  const {
    data: spotTradeHistoryDataRes,
    isLoading: spotTradeHistoryLoading,
    error: spotTradeHistoryError,
    refetch: refetchSpotTradeHistory,
  } = useQuery({
    queryKey: [
      'spot-trade-history',
      { wallet_address: wallet?.solanaAddress as Hex },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchTradeHistory(params),
    enabled: !!wallet?.solanaAddress && isWalletReady,
    // refetchInterval: () => (enabled ? 1000 * 20 : false),
    refetchInterval: 1000 * 20,
  });
  const router = useRouter();
  const subscriptionRef = useRef<WebSocketSubscription>(null);

  useEffect(() => {
    setTradeHistoryData((prev) => {
      if (wallet?.isHyperliquidVaultEthereumAddress) {
        return [];
      }
      const newTradeHistoryData: TradeHistoryItem[] = [];
      for (const fill of hypercoreTradeHistoryDataRes ?? []) {
        const tokenInfo = getHyperliquidCoinInfo({
          universeName: fill.coin,
          chain: TokenChain.HyperCore,
          hyperCoreMarketData: hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotBalances ?? [],
        });
        if (!tokenInfo) {
          continue;
        }
        newTradeHistoryData.push({
          symbol: tokenInfo.displaySymbol || tokenInfo.symbol,
          imageUrl: tokenInfo.imageUrl,
          chain: 'hypercore',
          tokenMint: undefined,
          timestamp: fill.time / 1000,
          isBuy: fill.side === 'B',
          onClick: () => {
            router.push(`/hypercore/${tokenInfo.pairNameForHypercore}`);
          },
          amountInNative: Number(fill.sz),
          amountInUsd: Number(fill.sz) * Number(fill.px),
          priceInUsd: Number(fill.px),
          marketCapInUsd: undefined,
          pnlInUsd: Number(fill.closedPnl),
        });
      }
      for (const fill of spotTradeHistoryDataRes ?? []) {
        newTradeHistoryData.push({
          symbol: fill.token_metadata.symbol,
          imageUrl: fill.token_metadata.image_url,
          chain: 'solana',
          tokenMint: fill.token_mint,
          timestamp: fill.timestamp,
          isBuy: fill.side === 'Buy',
          onClick: () => {
            router.push(`/spot/${fill.token_mint}`);
          },
          amountInNative: Number(fill.token_ui_amount),
          amountInUsd: Number(fill.token_ui_amount) * Number(fill.price),
          priceInUsd: Number(fill.price),
          marketCapInUsd: fill.marketCapInUsd,
          pnlInUsd: Number(fill.pnlInUsd),
          // pnlPercentage: Number(fill.pnlPercentage),
        });
      }
      if (isEqual(prev, newTradeHistoryData)) {
        return prev;
      }
      return (newTradeHistoryData ?? []).toSorted(
        (a, b) => b.timestamp - a.timestamp,
      );
    });
  }, [
    hyperCoreMarketData,
    hyperliquidUserData?.spotBalances,
    router,
    hypercoreTradeHistoryDataRes,
    spotTradeHistoryDataRes,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);
  useEffect(() => {
    if (!wallet?.ethereumAddress) {
      subscriptionRef.current?.unsubscribe();
      return;
    }
    hyperliquidService
      .subscribeToOrderUpdates(wallet.ethereumAddress as Hex, () => {
        refetchHypercoreTradeHistory();
      })
      .then((sub) => {
        subscriptionRef.current = sub;
      });
    return () => {
      subscriptionRef.current?.unsubscribe();
    };
  }, [refetchHypercoreTradeHistory, wallet?.ethereumAddress]);

  useEffect(() => {
    const handler = () => {
      setTimeout(() => {
        refetchSpotTradeHistory();
      }, 2000);
    };
    window.addEventListener('trade-success', handler);
    return () => {
      window.removeEventListener('trade-success', handler);
    };
  }, [refetchSpotTradeHistory]);

  return {
    tradeHistoryData,
    tradeHistoryLoading:
      hypercoreTradeHistoryLoading || spotTradeHistoryLoading,
    tradeHistoryError: hypercoreTradeHistoryError || spotTradeHistoryError,
  };
}
