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
import {
  getLighterOrderTriggerCondition,
  getLighterOrderType,
  isLighterTPSLOrder,
} from '@/lib/lighterOrders';
import { FrontendOpenOrdersResponse } from '@nktkas/hyperliquid';

export function useOpenOrdersDataSource({
  walletAddress,
}: {
  walletAddress: string | undefined;
}) {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const router = useRouter();
  const lighterState = useLighter();
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);

  // The Hyperliquidity Provider (HLP) vault currently requires the use of webdata2 data.
  const openOrders = useMemo(() => {
    if (
      !hyperliquidUserData?.openOrders ||
      hyperliquidUserData?.openOrders.length === 0
    ) {
      if (
        hyperliquidUserData?.webdata2?.openOrders &&
        hyperliquidUserData?.webdata2?.openOrders.length > 0
      ) {
        return hyperliquidUserData?.webdata2.openOrders;
      }
    }
    return hyperliquidUserData?.openOrders;
  }, [
    hyperliquidUserData?.openOrders,
    hyperliquidUserData?.webdata2.openOrders,
  ]);

  const perpsPositions = useMemo(() => {
    if (
      !hyperliquidUserData?.perpsPositions ||
      hyperliquidUserData?.perpsPositions.length === 0
    ) {
      if (
        hyperliquidUserData?.webdata2?.clearinghouseState?.assetPositions &&
        hyperliquidUserData?.webdata2?.clearinghouseState?.assetPositions
          .length > 0
      ) {
        return hyperliquidUserData?.webdata2.clearinghouseState.assetPositions;
      }
    }
    return hyperliquidUserData?.perpsPositions;
  }, [
    hyperliquidUserData?.perpsPositions,
    hyperliquidUserData?.webdata2.clearinghouseState.assetPositions,
  ]);

  return useMemo(() => {
    const openOrdersList: OpenOrderItem[] = [];
    for (const order of openOrders ?? []) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: order.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      openOrdersList.push({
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
        const isTPSL = isLighterTPSLOrder(order);
        const tpTriggerPrice = activeOrders.find(
          (i) =>
            i.type === 'take-profit' && i.parent_order_id === order.order_id,
        )?.trigger_price;
        const slTriggerPrice = activeOrders.find(
          (i) => i.type === 'stop-loss' && i.parent_order_id === order.order_id,
        )?.trigger_price;
        openOrdersList.push({
          orderId: order.order_id,
          chain: TokenChain.LighterPerps,
          unixTimestamp: order.created_at,
          orderType: getLighterOrderType(order),
          symbol: tokenInfo.symbol,
          displayName: tokenInfo.displaySymbol,
          isLong: !order.is_ask,
          onClick: () => {
            router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
          },
          filled:
            Number(order.remaining_base_amount) /
            Number(order.initial_base_amount),
          amountInNative: isTPSL ? null : order.initial_base_amount,
          limitPriceInUSD: order.price,
          reduceOnly: order.reduce_only,
          triggerCondition: getLighterOrderTriggerCondition(order, t),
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
    openOrdersList.sort((a, b) => b.unixTimestamp - a.unixTimestamp);
    return openOrdersList;
  }, [
    walletAddress,
    wallet?.ethereumAddress,
    openOrders,
    perpsPositions,
    perpsMarketData,
    hyperCoreMarketData,
    router,
    lighterState.accounts,
    lighterState.accountIndex,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    t,
  ]);
}
