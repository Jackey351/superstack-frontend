import { usePositions } from '@/hooks/use-positions';
import { useEffect } from 'react';
import {
  TVHideLineEvent,
  TVLineKind,
  TVShowLineEvent,
} from '../TVChart/utils/events';
import { useTradingViewChartContext } from '../TVChart/context';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useOpenOrders } from '@/hooks/use-open-orders';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';

export function useMonitoringPositionAndOpenOrders(isPerps: boolean) {
  const t = useTranslations();
  const { tokenId } = useParsePerpsId();
  const { widget } = useTradingViewChartContext();
  const { perpsPositionsData } = usePositions();
  const { perpsOpenOrdersData, hypercoreOpenOrdersData } = useOpenOrders();
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  useEffect(() => {
    if (!tokenId || !widget) return;
    widget.onChartReady(() => {
      const position = perpsPositionsData.find(
        (position) => position.position.coin === tokenId,
      );
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.AverageBuy,
            orderId: undefined,
          }),
        }),
      );
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.AverageSell,
            orderId: undefined,
          }),
        }),
      );
      if (position) {
        const isLong = Number(position.position.szi) > 0;
        const event = new TVShowLineEvent({
          priceUSD: Number(position.position.entryPx),
          kind: isLong ? TVLineKind.AverageBuy : TVLineKind.AverageSell,
          text: `${isLong ? t('Long') : t('Short')} ${BigNumber(position.position.szi).abs().toString()} ${position.position.coin}`,
          draggable: false,
          orderId: undefined,
        });
        dispatchEvent(
          new CustomEvent(TVShowLineEvent.type, {
            detail: event,
          }),
        );
      }
    });
  }, [tokenId, perpsPositionsData, widget, t]);
  useEffect(() => {
    if (!tokenId || !widget) return;
    widget.onChartReady(() => {
      const perpsLimitOrderList = perpsOpenOrdersData.filter(
        (order) =>
          order.coin === tokenId &&
          !order.isPositionTpsl &&
          order.orderType === 'Limit' &&
          isPerps,
      );
      const hypercoreLimitOrderList = hypercoreOpenOrdersData.filter(
        (order) => {
          const tokenInfo = getHyperliquidCoinInfo({
            universeName: order.coin,
            chain: TokenChain.HyperCore,
            hyperCoreMarketData: hyperCoreMarketData,
            spotBalances: [],
          });
          return (
            order.coin === tokenInfo?.universeName &&
            order.orderType === 'Limit' &&
            !isPerps
          );
        },
      );
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.OpenOrder,
            orderId: undefined,
          }),
        }),
      );
      perpsLimitOrderList.forEach((limitOrder) => {
        const side = limitOrder.side === 'B' ? 'Long' : 'Short';
        const event = new TVShowLineEvent({
          priceUSD: Number(limitOrder.limitPx),
          kind: TVLineKind.OpenOrder,
          text: `${side} ${limitOrder.side === 'B' ? 'below' : 'above'} $${limitOrder.limitPx} | ${limitOrder.origSz} ${limitOrder.coin}`,
          draggable: false,
          orderId: limitOrder.oid,
        });
        dispatchEvent(
          new CustomEvent(TVShowLineEvent.type, {
            detail: event,
          }),
        );
      });
      hypercoreLimitOrderList.forEach((limitOrder) => {
        const tokenInfo = getHyperliquidCoinInfo({
          universeName: limitOrder.coin,
          chain: TokenChain.HyperCore,
          hyperCoreMarketData: hyperCoreMarketData,
          spotBalances: [],
        });
        const side = limitOrder.side === 'B' ? 'Buy' : 'Sell';
        const event = new TVShowLineEvent({
          priceUSD: Number(limitOrder.limitPx),
          kind: TVLineKind.OpenOrder,
          text: `${side} ${limitOrder.side === 'B' ? 'below' : 'above'} $${limitOrder.limitPx} | ${limitOrder.origSz} ${tokenInfo?.displaySymbol}`,
          draggable: false,
          orderId: limitOrder.oid,
        });
        dispatchEvent(
          new CustomEvent(TVShowLineEvent.type, {
            detail: event,
          }),
        );
      });

      const stopLossMarketOrLimitOrderList = perpsOpenOrdersData.filter(
        (order) =>
          order.coin === tokenId &&
          !order.isPositionTpsl &&
          ['Stop Limit', 'Stop Market'].includes(order.orderType) &&
          isPerps,
      );
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.OpenSLOrder,
            orderId: undefined,
          }),
        }),
      );
      stopLossMarketOrLimitOrderList.forEach((stopMarketOrLimitOrder) => {
        const event = new TVShowLineEvent({
          priceUSD: Number(stopMarketOrLimitOrder.triggerPx),
          kind: TVLineKind.OpenSLOrder,
          text: `Place order ${stopMarketOrLimitOrder.side === 'B' ? 'above' : 'below'} $${stopMarketOrLimitOrder.triggerPx} | ${stopMarketOrLimitOrder.origSz} ${stopMarketOrLimitOrder.coin}`,
          draggable: false,
          orderId: stopMarketOrLimitOrder.oid,
        });
        dispatchEvent(
          new CustomEvent(TVShowLineEvent.type, {
            detail: event,
          }),
        );
      });

      const takeProfitMarketOrLimitOrderList = perpsOpenOrdersData.filter(
        (order) =>
          order.coin === tokenId &&
          !order.isPositionTpsl &&
          ['Take Profit Market', 'Take Profit Limit'].includes(
            order.orderType,
          ) &&
          isPerps,
      );
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.OpenTPOrder,
            orderId: undefined,
          }),
        }),
      );
      takeProfitMarketOrLimitOrderList.forEach(
        (takeProfitMarketOrLimitOrder) => {
          const event = new TVShowLineEvent({
            priceUSD: Number(takeProfitMarketOrLimitOrder.triggerPx),
            kind: TVLineKind.OpenTPOrder,
            text: `Place order ${takeProfitMarketOrLimitOrder.side === 'B' ? 'below' : 'above'} $${takeProfitMarketOrLimitOrder.triggerPx} | ${takeProfitMarketOrLimitOrder.origSz} ${takeProfitMarketOrLimitOrder.coin}`,
            draggable: false,
            orderId: takeProfitMarketOrLimitOrder.oid,
          });
          dispatchEvent(
            new CustomEvent(TVShowLineEvent.type, {
              detail: event,
            }),
          );
        },
      );
    });
  }, [
    tokenId,
    perpsOpenOrdersData,
    widget,
    t,
    hypercoreOpenOrdersData,
    hyperCoreMarketData,
    isPerps,
  ]);
  useEffect(() => {
    if (!tokenId || !widget) return;
    const position = perpsPositionsData.find(
      (position) => position.position.coin === tokenId,
    );
    if (position && position.position.liquidationPx) {
      const event = new TVShowLineEvent({
        priceUSD: Number(position.position.liquidationPx),
        priceNative: undefined,
        mcapUSD: undefined,
        mcapNative: undefined,
        draggable: false,
        kind: TVLineKind.PositionLiquidationPrice,
        text: t('Liquidation Price'),
        orderId: undefined,
      });
      dispatchEvent(
        new CustomEvent(TVShowLineEvent.type, {
          detail: event,
        }),
      );
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.PositionLiquidationPrice,
            orderId: undefined,
          }),
        }),
      );
    }
  }, [tokenId, perpsPositionsData, t, widget]);
}
