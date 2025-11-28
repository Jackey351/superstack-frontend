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
  }, [
    active,
    enableTPSL,
    orderType,
    stopLossPriceInUSD,
    stopLossTriggerPriceInUSD,
    t,
  ]);

  return handleStopMarketOrLimitOrder;
}
