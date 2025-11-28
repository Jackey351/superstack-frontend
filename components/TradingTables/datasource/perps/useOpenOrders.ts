import { useActiveWallet } from '@/context/wallet';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain, TradeSide } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useCancelOrder } from '@/services/OrderService/hooks/order/useCancelOrder';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { FrontendOpenOrdersResponse } from '@nktkas/hyperliquid';
import { OpenOrderItem } from '../../tables/perps/useOpenOrders';
import { useLighter } from '@/services/lighter/useLighter';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';

export function usePerpsOpenOrders({
  walletAddress,
}: {
  walletAddress: string | undefined;
}) {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const router = useRouter();
  const [perpsOpenOrdersData, setPerpsOpenOrdersData] =
    useState<FrontendOpenOrdersResponse>([]);
  const lighterState = useLighter();
  const [cancelLoading, setCancelLoading] = useState<number[]>([]);
  const cancelOrder = useCancelOrder();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);

  return useMemo(() => {
    const openOrders: OpenOrderItem[] = [];
    for (const order of perpsOpenOrdersData) {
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
          tpPriceInUSD: order.children.find((i) =>
            i.orderType.includes('Take Profit'),
          )?.triggerPx,
          slPriceInUSD: order.children.find((i) => i.orderType.includes('Stop'))
            ?.triggerPx,
          amountInUSD: String(Number(order.sz) * Number(order.limitPx)),
          entryPriceInUSD: order.limitPx,
          positionSide: order.side === 'B' ? TradeSide.Long : TradeSide.Short,
          isPositionTPSL: false,
        },
      });
    }
    if (walletAddress === wallet?.ethereumAddress) {
      for (const order of lighterState.accounts?.[lighterState.accountIndex]
        ?.activeOrders?.[0] ?? []) {
        const tokenInfo = getLighterCoinInfo({
          marketId: order.market_index,
          chain: TokenChain.LighterPerps,
          perpsMarketsStats: lighterState.perpsMarketsStats,
          perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
          accountData: lighterState.accounts?.[lighterState.accountIndex],
        });
        if (!tokenInfo) {
          continue;
        }
        const orderTypeMap: Record<string, string> = {
          limit: 'Limit',
          market: 'Market',
          take_profit: 'Take Profit',
          stop_loss: 'Stop Loss',
        };
        openOrders.push({
          orderId: order.order_id,
          chain: TokenChain.LighterPerps,
          unixTimestamp: order.created_at,
          orderType: orderTypeMap[order.type],
          symbol: tokenInfo.symbol,
          displayName: tokenInfo.displaySymbol,
          isLong: !order.is_ask,
          onClick: () => {
            router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
          },
          amountInNative: order.initial_base_amount,
          limitPriceInUSD: order.price,
          reduceOnly: order.reduce_only,
          triggerCondition: (() => {
            if (
              ['StopLossLimit', 'TakeProfitLimit'].includes(order.type) &&
              order.status === 'open'
            )
              return t('triggered');
            switch (order.type) {
              case 'StopLossLimit':
              case 'StopLoss':
                return t(
                  order.is_ask
                    ? 'price_below_trigger_price'
                    : 'price_above_trigger_price',
                  {
                    triggerPrice: order.trigger_price,
                  },
                );
              case 'TakeProfitLimit':
              case 'TakeProfit':
                return t(
                  order.is_ask
                    ? 'price_above_trigger_price'
                    : 'price_below_trigger_price',
                  {
                    triggerPrice: order.trigger_price,
                  },
                );
              default:
                return '-';
            }
          })(),
          tpsl: {
            symbol: tokenInfo.symbol,
            tpPriceInUSD: String(order.trigger_price),
            slPriceInUSD: String(order.trigger_price),
            amountInUSD: String(
              Number(order.initial_base_amount) * Number(order.price),
            ),
            entryPriceInUSD: order.price,
            positionSide: !order.is_ask ? TradeSide.Long : TradeSide.Short,
            isPositionTPSL: false,
          },
        });
      }
    }
    openOrders.sort((a, b) => b.unixTimestamp - a.unixTimestamp);
    return openOrders;
  }, [perpsOpenOrdersData, lighterState, walletAddress, wallet?.ethereumAddress, t]);
}
