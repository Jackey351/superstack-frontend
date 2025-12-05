import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { TokenChain, TradeSide } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { FrontendOpenOrdersResponse } from '@nktkas/hyperliquid';
import BigNumber from 'bignumber.js';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { OpenOrderItem } from '../../tables/perps/useOpenOrders';

export function useOpenOrdersDataSource({
  walletAddress,
}: {
  walletAddress: string | undefined;
}) {
  const router = useRouter();
  const { perpsMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);

  return useMemo(() => {
    const openOrders: OpenOrderItem[] = [];
    for (const order of hyperliquidUserData?.openOrders ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: order.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      openOrders.push({
        orderId: String(order.oid),
        chain: TokenChain.HyperPerps,
        unixTimestamp: order.timestamp / 1000,
        orderType: order.orderType,
        symbol: tokenInfo.symbol,
        displayName: tokenInfo.displaySymbol,
        isLong: order.side === 'B',
        onClick: () => {
          router.push(`/perps/${order.coin}`);
        },
        filled:
          (Number(order.origSz) - Number(order.sz)) / Number(order.origSz),
        amountInNative:
          order.isPositionTpsl && BigNumber(order.sz).eq(0)
            ? null
            : order.origSz,
        limitPriceInUSD: order.orderType.includes('Market')
          ? null
          : order.limitPx,
        reduceOnly: order.reduceOnly,
        triggerCondition: order.triggerCondition,
        tpsl: {
          symbol: tokenInfo.symbol,
          tpPriceInUSD: (
            order.children.find((i) =>
              (i as FrontendOpenOrdersResponse[number]).orderType.includes(
                'Take Profit',
              ),
            ) as FrontendOpenOrdersResponse[number] | undefined
          )?.triggerPx,
          slPriceInUSD: (
            order.children.find((i) =>
              (i as FrontendOpenOrdersResponse[number]).orderType.includes(
                'Stop',
              ),
            ) as FrontendOpenOrdersResponse[number] | undefined
          )?.triggerPx,
          amountInUSD: String(Number(order.sz) * Number(order.limitPx)),
          entryPriceInUSD: order.limitPx,
          positionSide: order.side === 'B' ? TradeSide.Long : TradeSide.Short,
          isPositionTPSL: false,
        },
      });
    }
    openOrders.sort((a, b) => b.unixTimestamp - a.unixTimestamp);
    return openOrders;
  }, [
    hyperliquidUserData?.openOrders,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    router,
  ]);
}
