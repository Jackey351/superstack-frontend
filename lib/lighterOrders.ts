import { IntlFunc } from '@/types';
import { LighterOrder } from '@/services/lighter/types';

export function getLighterOrderTriggerCondition(
  order: LighterOrder,
  t: IntlFunc,
) {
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
}

export function getLighterOrderType(order: LighterOrder) {
  const orderTypeMap: Record<string, string> = {
    limit: 'Limit',
    market: 'Market',
    'take-profit': 'Take Profit',
    'stop-loss': 'Stop Loss',
    'take-profit-limit': 'Take Profit Limit',
    'stop-loss-limit': 'Stop Loss Limit',
    twap: 'TWAP',
    'twap-sub': 'TWAP Sub',
  };
  return orderTypeMap[order.type];
}

export function isLighterTPSLOrder(order: LighterOrder) {
  return [
    'stop-loss-limit',
    'take-profit-limit',
    'stop-loss',
    'take-profit',
  ].includes(order.type);
}
