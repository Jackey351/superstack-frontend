import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import AmountInput from '../AmountInput';
import { OrderType } from '@/services/OrderService/types';
import { Button } from '../ui/button';

const TPPrice: FC = () => {
  const { form, calculator, tradingToken, orderType } = useOrderService();

  if (orderType === OrderType.MARKET) {
    return null;
  }

  return (
    <AmountInput
      form={form}
      onChange={(value) => {
        calculator.handlePayPriceInUSDChange({
          value,
        });
      }}
      name="core.pay.priceInUSD"
      placeholder="0.0"
      min={0}
      title="TP Price"
      inputClassName="text-base [&::placeholder]:font-sans"
      prefixClassName="text-sm"
      suffixClassName="text-xs"
      className="border border-white/5 bg-[#0A0A0B]/50"
      shouldRestoreInvalidValueOnBlur={false}
      suffix={
        <Button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            calculator.handlePayPriceInUSDChange({
              value: tradingToken.currentPriceInUSD,
            });
          }}
          className="h-5.5 cursor-pointer px-2 text-xs"
          variant="blue"
        >
          Mid
        </Button>
      }
      isAllowed={(values) =>
        tradingToken.validators.price?.(values.value) ?? true
      }
    />
  );
};

export default TPPrice;
