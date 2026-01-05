import { OrderType } from '@/services/OrderService/types';
import { useCallback } from 'react';
import {
  TVHideLineEvent,
  TVShowLineEvent,
  TVLineKind,
} from '../../TVChart/utils/events';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

export function useStopMarketOrLimitOrder() {
  const t = useTranslations();
  const { orderType, form, active } = useOrderService();
  const stopLossPriceInUSD = form.watch('tpsl.sl.priceInUSD');
  const stopLossTriggerPriceInUSD = form.watch('tpsl.sl.triggerPriceInUSD');
  const takeProfitPriceInUSD = form.watch('tpsl.tp.priceInUSD');
  const takeProfitTriggerPriceInUSD = form.watch('tpsl.tp.triggerPriceInUSD');
  const enableTPSL = form.watch('enableTPSL');

  const handleStopMarketOrLimitOrder = useCallback(() => {
    if (!active) return;
    if (
      [OrderType.STOP_LIMIT, OrderType.STOP_MARKET].includes(orderType) ||
      ([OrderType.MARKET, OrderType.LIMIT].includes(orderType) && enableTPSL)
    ) {
      if (BigNumber(stopLossTriggerPriceInUSD).gt(0)) {
        const event = new TVShowLineEvent({
          priceUSD: Number(stopLossTriggerPriceInUSD),
          draggable: true,
          kind: TVLineKind.SLTrigger,
          text: t('Stop Price'),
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
              kind: TVLineKind.SLTrigger,
              orderId: undefined,
            }),
          }),
        );
      }
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.SLTrigger,
            orderId: undefined,
          }),
        }),
      );
    }
    if (
      [OrderType.TAKE_PROFIT_LIMIT, OrderType.TAKE_PROFIT_MARKET].includes(
        orderType,
      ) ||
      ([OrderType.MARKET, OrderType.LIMIT].includes(orderType) && enableTPSL)
    ) {
      if (BigNumber(takeProfitTriggerPriceInUSD).gt(0)) {
        const event = new TVShowLineEvent({
          priceUSD: Number(takeProfitTriggerPriceInUSD),
          draggable: true,
          kind: TVLineKind.TPTrigger,
          text: t('Take Profit Price'),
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
              kind: TVLineKind.TPTrigger,
              orderId: undefined,
            }),
          }),
        );
      }
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.TPTrigger,
            orderId: undefined,
          }),
        }),
      );
    }

    if (orderType === OrderType.STOP_LIMIT) {
      if (BigNumber(stopLossPriceInUSD).gt(0)) {
        const event = new TVShowLineEvent({
          priceUSD: Number(stopLossPriceInUSD),
          draggable: true,
          kind: TVLineKind.SLPrice,
          text: t('Limit Price'),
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
              kind: TVLineKind.SLPrice,
              orderId: undefined,
            }),
          }),
        );
      }
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.SLPrice,
            orderId: undefined,
          }),
        }),
      );
    }
    if (orderType === OrderType.TAKE_PROFIT_LIMIT) {
      if (BigNumber(takeProfitPriceInUSD).gt(0)) {
        const event = new TVShowLineEvent({
          priceUSD: Number(takeProfitPriceInUSD),
          draggable: true,
          kind: TVLineKind.TPPrice,
          text: t('Limit Price'),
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
              kind: TVLineKind.TPPrice,
              orderId: undefined,
            }),
          }),
        );
      }
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.TPPrice,
            orderId: undefined,
          }),
        }),
      );
    }
  }, [
    active,
    enableTPSL,
    orderType,
    stopLossPriceInUSD,
    stopLossTriggerPriceInUSD,
    t,
    takeProfitPriceInUSD,
    takeProfitTriggerPriceInUSD,
  ]);

  return handleStopMarketOrLimitOrder;
}
