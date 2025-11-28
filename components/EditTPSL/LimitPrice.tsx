import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import AmountInput from '../AmountInput';
import { FormControl, FormField, FormItem } from '../ui/form';
import { Checkbox } from '../ui/checkbox';
import { cn } from '@/lib/utils';
import { useEditTPSLContext } from './context';

const LimitPrice: FC = () => {
  const { form, calculator, tradingToken } = useOrderService();
  const { alreadyHasTPOrder, alreadyHasSLOrder } = useEditTPSLContext();

  const useLimitPriceForPositionTPSL = form.watch('positionTPSL.useLimitPrice');

  return (
    <div className="flex flex-col gap-2">
      <FormField
        control={form.control}
        name={`positionTPSL.useLimitPrice`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <div className="flex w-fit items-center gap-2">
                <Checkbox
                  checked={field.value}
                  id="useLimitPriceForPositionTPSL"
                  onCheckedChange={field.onChange}
                  className="size-3! cursor-pointer rounded-xs!"
                  disabled={alreadyHasTPOrder && alreadyHasSLOrder}
                />
                <label
                  className={cn(
                    'cursor-pointer text-sm',
                    field.value ? 'text-slate-50' : 'text-slate-500',
                  )}
                  htmlFor="useLimitPriceForPositionTPSL"
                >
                  Limit Price
                </label>
              </div>
            </FormControl>
          </FormItem>
        )}
      />
      {useLimitPriceForPositionTPSL && (
        <div className="flex items-center gap-2">
          {!alreadyHasTPOrder && (
            <AmountInput
              form={form}
              onChange={calculator.handleTakeProfitPriceChange}
              name={`tpsl.tp.priceInUSD`}
              placeholder="0.0"
              min={0}
              title="TP Limit Price"
              size="sm"
              prefix="$"
              prefixClassName="text-sm"
              inputClassName="text-sm [&::placeholder]:font-sans"
              suffixClassName="text-xs"
              shouldRestoreInvalidValueOnBlur={false}
              className="border border-white/5 bg-[#0A0A0B]/50"
              isAllowed={(values) =>
                tradingToken.validators.price?.(values.value) ?? true
              }
            />
          )}
          {!alreadyHasSLOrder && (
            <AmountInput
              form={form}
              onChange={calculator.handleStopLossPriceChange}
              name={`tpsl.sl.priceInUSD`}
              placeholder="0.0"
              min={0}
              title="SL Limit Price"
              size="sm"
              prefix="$"
              prefixClassName="text-sm"
              inputClassName="text-sm [&::placeholder]:font-sans"
              suffixClassName="text-xs"
              shouldRestoreInvalidValueOnBlur={false}
              className="border border-white/5 bg-[#0A0A0B]/50"
              isAllowed={(values) =>
                tradingToken.validators.price?.(values.value) ?? true
              }
            />
          )}
        </div>
      )}
    </div>
  );
};

export default LimitPrice;
