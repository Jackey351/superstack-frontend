import { orderSchema } from '@/services/OrderService/formSchema';
import { OrderType, TradeIntent } from '@/services/OrderService/types';
import { useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import {
  TVHideLineEvent,
  TVShowLineEvent,
  TVLineKind,
} from '../../TVChart/utils/events';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import { useTradingPageContext } from '@/components/TradingPage/context';

export function useLimitOrder(
  form: UseFormReturn<z.infer<typeof orderSchema>>,
) {
  const t = useTranslations();
  const { payToken, receiveToken, orderType, isOpenPosition, active } =
    useOrderService();
  const { tradeAction } = useTradingPageContext();
  const isPageOpenPosition = tradeAction.intent === TradeIntent.Open;
  const receivePriceInUSD = form.watch('core.receive.priceInUSD');
  const receiveMarketCapInUSD = form.watch('core.receive.marketCapInUSD');
  const payPriceInUSD = form.watch('core.pay.priceInUSD');
  const payMarketCapInUSD = form.watch('core.pay.marketCapInUSD');

  const handleLimitOrder = useCallback(() => {
    if (!active) return;
    if (
      !(
        (isPageOpenPosition && isOpenPosition) ||
        (!isPageOpenPosition && !isOpenPosition)
      )
    ) {
      return;
    }

    if (orderType === OrderType.LIMIT) {
      const priceUSD = isOpenPosition
        ? Number(receivePriceInUSD)
        : Number(payPriceInUSD);
      const priceNative = isOpenPosition
        ? Number(receivePriceInUSD) / Number(receiveToken.currentPriceInUSD)
        : Number(payPriceInUSD) / Number(payToken.currentPriceInUSD);
      const mcapUSD = isOpenPosition
        ? Number(receiveMarketCapInUSD)
        : Number(payMarketCapInUSD);
      const mcapNative = isOpenPosition
        ? Number(receiveMarketCapInUSD) / Number(receiveToken.currentPriceInUSD)
        : Number(payMarketCapInUSD) / Number(payToken.currentPriceInUSD);
      if (priceUSD > 0) {
        const event = new TVShowLineEvent({
          priceUSD,
          priceNative,
          mcapUSD,
          mcapNative,
          draggable: true,
          kind: TVLineKind.Limit,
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
              kind: TVLineKind.Limit,
              orderId: undefined,
            }),
          }),
        );
      }
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.Limit,
            orderId: undefined,
          }),
        }),
      );
    }
  }, [
    active,
    isPageOpenPosition,
    isOpenPosition,
    orderType,
    payMarketCapInUSD,
    payPriceInUSD,
    receiveMarketCapInUSD,
    receivePriceInUSD,
    receiveToken.currentPriceInUSD,
    payToken.currentPriceInUSD,
    t,
  ]);

  return handleLimitOrder;
}
