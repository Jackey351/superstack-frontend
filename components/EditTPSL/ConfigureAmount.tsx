import React, { FC, useEffect } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { FormControl, FormField, FormItem } from '../ui/form';
import { cn } from '@/lib/utils';
import { Checkbox } from '../ui/checkbox';
import numbro from 'numbro';
import Slider from '../Slider';
import BigNumber from 'bignumber.js';
import { useEditTPSLContext } from './context';

const ConfigureAmount: FC = () => {
  const { form, calculator, receiveToken } = useOrderService();
  const { alreadyHasTPOrder, alreadyHasSLOrder, isPositionTPSL } =
    useEditTPSLContext();

  const configureAmountForPositionTPSL = form.watch(
    'positionTPSL.configureAmount',
  );
  let receiveAmountInNative = BigNumber(
    form.watch('core.receive.amountInNative'),
  );
  if (receiveAmountInNative.isNaN()) {
    receiveAmountInNative = BigNumber(0);
  }

  useEffect(() => {
    if (!isPositionTPSL) {
      form.setValue('positionTPSL.configureAmount', true);
    }
  }, [form, isPositionTPSL]);

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center justify-between">
        <FormField
          control={form.control}
          name={`positionTPSL.configureAmount`}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="flex w-fit items-center gap-2">
                  <Checkbox
                    checked={field.value}
                    id="positionTPSL.configureAmount"
                    onCheckedChange={field.onChange}
                    className="size-3! cursor-pointer rounded-xs!"
                    disabled={
                      (alreadyHasTPOrder && alreadyHasSLOrder) ||
                      !isPositionTPSL
                    }
                  />
                  <label
                    className={cn(
                      'cursor-pointer text-sm',
                      field.value ? 'text-slate-50' : 'text-slate-500',
                    )}
                    htmlFor="positionTPSL.configureAmount"
                  >
                    Configure Amount
                  </label>
                </div>
              </FormControl>
            </FormItem>
          )}
        />
        {configureAmountForPositionTPSL && (
          <div>
            {numbro(receiveAmountInNative.toNumber()).format({
              thousandSeparated: true,
            })}{' '}
            {receiveToken?.displaySymbol}
          </div>
        )}
      </div>
      {configureAmountForPositionTPSL && (
        <Slider
          form={form}
          name="core.receive.amountInPercentageOfBalance"
          className="mb-6"
          min={0}
          max={100}
          step={1}
          tracks={[0, 25, 50, 75, 100]}
          renderTrack={(track) => `${track}%`}
          onValueChange={(value) => {
            calculator.handleReceiveAmountInPercentageOfBalanceChange({
              value: value[0].toString(),
            });
          }}
        />
      )}
    </div>
  );
};

export default ConfigureAmount;
