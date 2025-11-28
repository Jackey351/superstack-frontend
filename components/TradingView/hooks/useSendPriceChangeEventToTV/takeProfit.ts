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

export function useTakeProfit() {
  const t = useTranslations();
  const { orderType, form, active } = useOrderService();
  const takeProfitTriggerPriceInUSD = form.watch('tpsl.tp.triggerPriceInUSD');
  const enableTPSL = form.watch('enableTPSL');

  const handleTakeProfit = useCallback(() => {
    if (!active) return;
    if ([OrderType.MARKET, OrderType.LIMIT].includes(orderType) && enableTPSL) {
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
  }, [active, enableTPSL, orderType, t, takeProfitTriggerPriceInUSD]);

  return handleTakeProfit;
}
