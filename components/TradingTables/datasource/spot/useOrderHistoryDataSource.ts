import { useEffect, useRef, useState } from 'react';
import { OrderHistoryItem } from '../../tables/spot/useOrderHistoryTableColumns';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { Hex } from 'viem';
import { hyperliquidService } from '@/services/hyperliquid';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { WebSocketSubscription } from '@nktkas/hyperliquid';
import { isEqual } from 'lodash-es';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useRouter } from 'next/navigation';
import { fetchOrderHistory } from '@/api/tradeTable';
import { useIsWalletReady } from '@/context/misc/useIsWalletReady';

export function useOrderHistoryDataSource({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  enabled = true,
}: { enabled?: boolean } = {}) {
  const { wallet } = useActiveWallet();
  const isWalletReady = useIsWalletReady();
  const [orderHistoryData, setOrderHistoryData] = useState<OrderHistoryItem[]>(
    [],
  );
  const {
    data: hypercoreOrderHistoryDataRes,
    isLoading: hypercoreOrderHistoryLoading,
    error: hypercoreOrderHistoryError,
    refetch: refetchHypercoreOrderHistory,
  } = useQuery({
    queryKey: ['perps-order-history', wallet?.ethereumAddress as Hex],
    queryFn: ({ queryKey: [, address] }) =>
      hyperliquidService.getHistoricalOrders(address),
    enabled: Boolean(!!wallet?.ethereumAddress && isWalletReady && enabled),
  });

  const {
    data: spotOrderHistoryDataRes,
    isLoading: spotOrderHistoryLoading,
    error: spotOrderHistoryError,
    refetch: refetchSpotOrderHistory,
  } = useQuery({
    queryKey: [
      'spot-order-history',
      { wallet_address: wallet?.solanaAddress as Hex },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchOrderHistory(params),
    enabled: Boolean(!!wallet?.solanaAddress && isWalletReady && enabled),
    // refetchInterval: () => (enabled ? 1000 * 20 : false),
    refetchInterval: 1000 * 20,
  });

  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const router = useRouter();
  const subscriptionRef = useRef<WebSocketSubscription>(null);

  useEffect(() => {
    setOrderHistoryData((prev) => {
      if (wallet?.isHyperliquidVaultEthereumAddress) {
        return [];
      }
      const newOrderHistoryData: OrderHistoryItem[] = [];
      for (const order of hypercoreOrderHistoryDataRes ?? []) {
        const tokenInfo = getHyperliquidCoinInfo({
          universeName: order.order.coin,
          chain: TokenChain.HyperCore,
          hyperCoreMarketData: hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotBalances ?? [],
        });
        if (!tokenInfo) {
          continue;
        }
        newOrderHistoryData.push({
          symbol: tokenInfo.displaySymbol,
          imageUrl: tokenInfo.imageUrl,
          chain: 'hypercore',
          tokenMint: undefined,
          timestamp: order.statusTimestamp / 1000,
          isBuy: order.order.side === 'B',
          onClick: () => {
            router.push(`/hypercore/${tokenInfo.pairNameForHypercore}`);
          },
          amountInNative: Number(order.order.sz),
          isMarketOrder: order.order.orderType === 'Market',
          priceInUsd: Number(order.order.limitPx),
          marketCapInUsd: undefined,
          filledSize: Number(order.order.origSz) - Number(order.order.sz),
          filledInPercentage:
            ((Number(order.order.origSz) - Number(order.order.sz)) /
              Number(order.order.origSz)) *
            100,
          status: order.status,
          orderType: order.order.orderType,
          side: order.order.side,
        });
      }
      for (const order of spotOrderHistoryDataRes ?? []) {
        newOrderHistoryData.push({
          symbol: order.token_metadata.symbol,
          imageUrl: order.token_metadata.image_url,
          chain: 'solana',
          tokenMint: order.token_mint,
          timestamp: order.timestamp,
          isBuy: order.side === 'Buy',
          onClick: () => {
            router.push(`/spot/${order.token_mint}`);
          },
          amountInNative: Number(order.token_ui_amount),
          isMarketOrder: order.order_type === 'Market',
          priceInUsd: Number(order.price),
          marketCapInUsd: order.marketCapInUsd,
          filledSize: Number(order.token_ui_amount) * Number(order.filled),
          filledInPercentage: order.filled * 100,
          status: order.status,
          side: order.side,
          orderType: order.order_type,
        });
      }
      if (isEqual(prev, newOrderHistoryData)) {
        return prev;
      }
      return (newOrderHistoryData ?? []).toSorted(
        (a, b) => b.timestamp - a.timestamp,
      );
    });
  }, [
    hyperCoreMarketData,
    hyperliquidUserData?.spotBalances,
    router,
    hypercoreOrderHistoryDataRes,
    spotOrderHistoryDataRes,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);
  useEffect(() => {
    if (!wallet?.ethereumAddress || !enabled) {
      subscriptionRef.current?.unsubscribe();
      return;
    }
    hyperliquidService
      .subscribeToOrderUpdates(wallet.ethereumAddress as Hex, () => {
        refetchHypercoreOrderHistory();
      })
      .then((sub) => {
        subscriptionRef.current = sub;
      });
    return () => {
      subscriptionRef.current?.unsubscribe();
    };
  }, [refetchHypercoreOrderHistory, wallet?.ethereumAddress, enabled]);
  useEffect(() => {
    const handler = () => {
      setTimeout(() => {
        refetchSpotOrderHistory();
      }, 2000);
    };
    window.addEventListener('trade-success', handler);
    return () => {
      window.removeEventListener('trade-success', handler);
    };
  }, [refetchSpotOrderHistory]);

  return {
    orderHistoryData,
    orderHistoryLoading:
      hypercoreOrderHistoryLoading || spotOrderHistoryLoading,
    orderHistoryError: hypercoreOrderHistoryError || spotOrderHistoryError,
  };
}
