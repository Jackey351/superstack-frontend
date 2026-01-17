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
import { useActiveWallet } from '@/context/wallet';
import { AccountMode } from 'superstack-wallet-sdk';
import Tooltip from '@/components/Tooltip';

const OrderTypeTab = () => {
  const { tradingToken, tradeAction, active } = useOrderService();
  const { orderType, setOrderType } = useTradingPageContext();
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const [firstOrderType, secondOrderType, ...restOrderTypes] =
    tradingToken.availableOrderTypes[tradeAction.intent];
  const availableUnifiedModeOrderTypes =
    tradingToken.availableUnifiedModeOrderTypes[tradeAction.intent];
  const isUnifiedMode = wallet?.accountMode === AccountMode.Unified;

  const handleSetOrderType = useCallback(
    (orderType: OrderType) => {
      setOrderType(orderType);
    },
    [setOrderType],
  );
  const isOrderTypeDisabled = useCallback(
    (type: OrderType) => {
      return isUnifiedMode
        ? !availableUnifiedModeOrderTypes.includes(type)
        : false;
    },
    [isUnifiedMode, availableUnifiedModeOrderTypes],
  );

  if (!active) {
    return null;
  }

  return (
    <div className="border-white-200 relative flex items-center border-b px-3 text-sm">
      {[firstOrderType, secondOrderType].map((type, index) => {
        const button = (
          <button
            key={index}
            className={cn(
              `relative h-8 items-center justify-center px-3 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50`,
              orderType === type && !isOrderTypeDisabled(type)
                ? 'text-slate-50'
                : 'text-slate-400',
              !isOrderTypeDisabled(type)
                ? 'cursor-pointer'
                : 'cursor-not-allowed',
            )}
            onClick={() => handleSetOrderType(type)}
            disabled={isOrderTypeDisabled(type)}
          >
            {type ? t(type) : type}
            {orderType === type && (
              <motion.div
                className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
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
        );
        if (isOrderTypeDisabled(type)) {
          return (
            <Tooltip key={index} trigger={button} side="bottom">
              {t('order_type_unavailable_in_unified_mode')}
            </Tooltip>
          );
        }
        return button;
      })}
      {restOrderTypes.length !== 0 && (
        <div className="relative">
          <Select value={orderType} onValueChange={handleSetOrderType}>
            {(() => {
              const trigger = (
                <SelectTrigger
                  className={cn(
                    'h-8! bg-transparent! py-0! pr-2! pl-3!',
                    'rounded-none! border-x-0! border-t-0! border-b-0!',
                    'focus-within:ring-0!',
                    restOrderTypes.includes(orderType)
                      ? 'text-slate-50'
                      : 'text-slate-400',
                    !restOrderTypes.every(isOrderTypeDisabled)
                      ? 'cursor-pointer'
                      : 'cursor-not-allowed',
                  )}
                >
                  <SelectValue>
                    {restOrderTypes.includes(orderType)
                      ? t(orderType)
                      : t('Pro')}
                  </SelectValue>
                </SelectTrigger>
              );
              if (isUnifiedMode) {
                return (
                  <Tooltip trigger={trigger} side="bottom">
                    {t('order_type_unavailable_in_unified_mode')}
                  </Tooltip>
                );
              }
              return trigger;
            })()}
            {!restOrderTypes.every(isOrderTypeDisabled) && (
              <SelectContent>
                {restOrderTypes.map((type) => {
                  const item = (
                    <SelectItem
                      key={type}
                      value={type}
                      disabled={isOrderTypeDisabled(type)}
                    >
                      {type ? t(type) : type}
                    </SelectItem>
                  );
                  return item;
                })}
              </SelectContent>
            )}
          </Select>
          {restOrderTypes.includes(orderType) && (
            <motion.div
              className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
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
