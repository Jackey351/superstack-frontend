import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTradingPageContext } from '@/components/TradingPage/context';
import { OrderType } from '@/services/OrderService/types';
import { useCallback } from 'react';

const OrderTypeTab = () => {
  const { tradingToken, tradeAction, active } = useOrderService();
  const { orderType, setOrderType } = useTradingPageContext();
  const t = useTranslations();
  const [firstOrderType, secondOrderType, ...restOrderTypes] =
    tradingToken.availableOrderTypes[tradeAction.intent];

  const handleSetOrderType = useCallback(
    (orderType: OrderType) => {
      setOrderType(orderType);
    },
    [setOrderType],
  );

  if (!active) {
    return null;
  }

  return (
    <div className="border-white-200 relative flex items-center border-b px-3 text-sm">
      {[firstOrderType, secondOrderType].map((type, index) => (
        <button
          key={index}
          className={`relative h-8 cursor-pointer px-3 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50 ${
            orderType === type ? 'text-slate-50' : 'text-slate-400'
          }`}
          onClick={() => handleSetOrderType(type)}
        >
          {type ? t(type) : type}
          {orderType === type && (
            <motion.div
              className="absolute right-0 bottom-0 left-0 h-px bg-white"
              layoutId="activeOrderTypeTabLine"
              style={{
                originY: '0px',
              }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
                mass: 0.5,
              }}
            />
          )}
        </button>
      ))}
      {restOrderTypes.length !== 0 && (
        <div className="relative">
          <Select value={orderType} onValueChange={handleSetOrderType}>
            <SelectTrigger
              className={cn(
                'h-8! bg-transparent! py-0! pr-2! pl-3!',
                'rounded-none! border-x-0! border-t-0! border-b-0!',
                'focus-within:ring-0!',
                restOrderTypes.includes(orderType)
                  ? 'text-slate-50'
                  : 'text-slate-400',
              )}
            >
              <SelectValue>
                {restOrderTypes.includes(orderType) ? t(orderType) : t('Pro')}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {restOrderTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type ? t(type) : type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {restOrderTypes.includes(orderType) && (
            <motion.div
              className="absolute right-0 bottom-0 left-0 h-px bg-white"
              layoutId="activeOrderTypeTabLine"
              style={{
                originY: '0px',
              }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
                mass: 0.5,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default OrderTypeTab;
