import { useEffect, useState } from 'react';
import { OpenOrderItem } from '../../tables/spot/useOpenOrdersTableColumns';
import { useOpenOrders } from '@/hooks/use-open-orders';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useRouter } from 'next/navigation';
import { useActiveWallet } from '@/context/wallet';

export function useOpenOrdersDataSource({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  enabled = true,
}: {
  enabled: boolean;
}) {
  const { wallet } = useActiveWallet();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hypercoreOpenOrdersData, spotOpenOrdersData } = useOpenOrders();
  const [openOrdersData, setOpenOrdersData] = useState<OpenOrderItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    const openOrders: OpenOrderItem[] = [];
    if (wallet?.isHyperliquidVaultEthereumAddress) {
      setOpenOrdersData([]);
      return;
    }
    for (const order of hypercoreOpenOrdersData) {
      const tokenInfo = getHyperliquidCoinInfo({
        universeName: order.coin,
        chain: TokenChain.HyperCore,
        hyperCoreMarketData: hyperCoreMarketData,
        spotBalances: hyperliquidUserData?.spotBalances ?? [],
      });
      if (!tokenInfo) {
        continue;
      }

      openOrders.push({
        orderId: order.oid,
        symbol: tokenInfo.displaySymbol,
        imageUrl: tokenInfo.imageUrl,
        tokenMint: undefined,
        chain: 'hypercore',
        timestamp: order.timestamp / 1000,
        isBuy: order.side === 'B',
        onClick: () => {
          router.push(`/hypercore/${tokenInfo.pairNameForHypercore}`);
        },
        filled:
          (Number(order.origSz) - Number(order.sz)) / Number(order.origSz),
        amountInNative: Number(order.sz),
        priceInUsd: Number(order.limitPx),
        marketCapInUsd: undefined,
        orderType: order.orderType,
        cancelOrderParams: {
          orderId: order.oid,
          orderMethod: TokenChain.HyperCore,
          universeName: order.coin,
        },
      });
    }
    for (const order of spotOpenOrdersData) {
      openOrders.push({
        orderId: order.order_id,
        symbol: order.token_metadata.symbol,
        imageUrl: order.token_metadata.image_url,
        tokenMint: order.token_mint,
        chain: 'solana',
        timestamp: order.timestamp,
        isBuy: order.side === 'Buy',
        onClick: () => {
          router.push(`/spot/${order.token_mint}`);
        },
        filled: order.filled,
        amountInNative: Number(order.token_ui_amount),
        priceInUsd: Number(order.price),
        marketCapInUsd: order.marketCapInUsd,
        orderType: order.order_type,
        cancelOrderParams: {
          orderId: order.order_id,
          orderMethod: TokenChain.Solana,
        },
      });
    }
    setOpenOrdersData(openOrders.toSorted((a, b) => b.timestamp - a.timestamp));
  }, [
    hyperCoreMarketData,
    hypercoreOpenOrdersData,
    hyperliquidUserData?.spotBalances,
    router,
    spotOpenOrdersData,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);

  return {
    openOrdersData,
    openOrdersLoading: false,
    openOrdersError: null,
  };
}
