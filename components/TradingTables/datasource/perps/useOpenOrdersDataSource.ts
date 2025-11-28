import { useActiveWallet } from '@/context/wallet';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain, TradeSide } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { OpenOrderItem } from '../../tables/perps/useOpenOrders';
import { useLighter } from '@/services/lighter/useLighter';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';

export function useOpenOrdersDataSource({
  walletAddress,
}: {
  walletAddress: string | undefined;
}) {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const router = useRouter();
  const lighterState = useLighter();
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
      const activeOrders =
        lighterState.accounts?.[lighterState.accountIndex]?.activeOrders?.[0] ??
        [];
      for (const order of activeOrders) {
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
        const isTPSL = [
          'stop-loss-limit',
          'take-profit-limit',
          'stop-loss',
          'take-profit',
        ].includes(order.type);
        const orderTypeMap: Record<string, string> = {
          limit: 'Limit',
          market: 'Market',
          'take-profit': 'Take Profit',
          'stop-loss': 'Stop Loss',
          'take-profit-limit': 'Take Profit Limit',
          'stop-loss-limit': 'Stop Loss Limit',
          twap: 'TWAP',
        };
        const tpTriggerPrice = activeOrders.find(
          (i) =>
            i.type === 'take-profit' && i.parent_order_id === order.order_id,
        )?.trigger_price;
        const slTriggerPrice = activeOrders.find(
          (i) => i.type === 'stop-loss' && i.parent_order_id === order.order_id,
        )?.trigger_price;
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
          amountInNative: isTPSL ? null : order.initial_base_amount,
          limitPriceInUSD: order.price,
          reduceOnly: order.reduce_only,
          triggerCondition: (() => {
            if (
              ['stop-loss-limit', 'take-profit-limit'].includes(order.type) &&
              order.status === 'open'
            )
              return t('triggered');
            switch (order.type) {
              case 'stop-loss-limit':
              case 'stop-loss':
                return t(
                  order.is_ask
                    ? 'price_below_trigger_price'
                    : 'price_above_trigger_price',
                  {
                    triggerPrice: order.trigger_price,
                  },
                );
              case 'take-profit-limit':
              case 'take-profit':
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
            tpPriceInUSD:
              isTPSL || tpTriggerPrice === undefined
                ? undefined
                : String(tpTriggerPrice),
            slPriceInUSD:
              isTPSL || slTriggerPrice === undefined
                ? undefined
                : String(slTriggerPrice),
            amountInUSD: isTPSL
              ? undefined
              : String(Number(order.initial_base_amount) * Number(order.price)),
            entryPriceInUSD: isTPSL ? undefined : order.price,
            positionSide: isTPSL
              ? undefined
              : !order.is_ask
                ? TradeSide.Long
                : TradeSide.Short,
            isPositionTPSL: false,
          },
        });
      }
    }
    openOrders.sort((a, b) => b.unixTimestamp - a.unixTimestamp);
    return openOrders;
  }, [
    walletAddress,
    wallet?.ethereumAddress,
    hyperliquidUserData?.openOrders,
    hyperliquidUserData?.perpsPositions,
    perpsMarketData,
    router,
    lighterState.accounts,
    lighterState.accountIndex,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    t,
  ]);
}
