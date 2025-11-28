import { useEffect, useState } from 'react';
import { OpenOrderItem } from './useColumns';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useRouter } from 'next/navigation';
import { useOpenOrders } from '@/hooks/use-open-orders';
import BigNumber from 'bignumber.js';

export function useDataSource() {
  const [openOrders, setOpenOrders] = useState<OpenOrderItem[]>([]);
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { perpsOpenOrdersData, hypercoreOpenOrdersData, spotOpenOrdersData } =
    useOpenOrders();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const router = useRouter();

  useEffect(() => {
    const openOrders: OpenOrderItem[] = [];
    for (const order of perpsOpenOrdersData) {
      openOrders.push({
        id: `perps-${order.oid}`,
        symbol: order.coin,
        imageUrl: '',
        tokenMint: undefined,
        isBuy: order.side === 'B',
        onClick: () => {
          router.push(`/perps/${order.coin}`);
        },
        orderType: order.orderType,
        size:
          order.isPositionTpsl && BigNumber(order.sz).eq(0)
            ? '-'
            : order.origSz,
        orderMethod: TokenChain.HyperPerps,
        filledPercentage:
          ((Number(order.origSz) - Number(order.sz)) / Number(order.origSz)) *
          100,
        cancelOrderParams: {
          orderId: order.oid,
          orderMethod: TokenChain.HyperPerps,
          tokenId: order.coin,
        },
      });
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
        id: `hypercore-${order.oid}`,
        symbol: tokenInfo.displaySymbol,
        imageUrl: tokenInfo.imageUrl,
        tokenMint: undefined,
        isBuy: order.side === 'B',
        onClick: () => {
          router.push(`/hypercore/${tokenInfo.pairNameForHypercore}`);
        },
        orderType: order.orderType,
        size: order.sz,
        orderMethod: TokenChain.HyperCore,
        filledPercentage:
          ((Number(order.origSz) - Number(order.sz)) / Number(order.origSz)) *
          100,
        cancelOrderParams: {
          orderId: order.oid,
          orderMethod: TokenChain.HyperCore,
          universeName: order.coin,
        },
      });
    }
    for (const order of spotOpenOrdersData) {
      openOrders.push({
        id: `spot-${order.order_id}`,
        symbol: order.token_metadata.symbol,
        imageUrl: order.token_metadata.image_url,
        tokenMint: order.token_mint,
        isBuy: order.side === 'Buy',
        onClick: () => {
          router.push(`/spot/${order.token_mint}`);
        },
        orderType: order.order_type,
        size: String(order.token_ui_amount),
        orderMethod: TokenChain.Solana,
        filledPercentage: order.filled,
        cancelOrderParams: {
          orderId: order.order_id,
          orderMethod: TokenChain.Solana,
        },
      });
    }
    setOpenOrders(openOrders);
  }, [
    hyperCoreMarketData,
    hypercoreOpenOrdersData,
    hyperliquidUserData,
    perpsOpenOrdersData,
    router,
    spotOpenOrdersData,
  ]);

  return {
    openOrders,
  };
}
