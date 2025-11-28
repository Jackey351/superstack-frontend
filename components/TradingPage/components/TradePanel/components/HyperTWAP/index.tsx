import AmountInput from '@/components/AmountInput';
import { Checkbox } from '@/components/ui/checkbox';
import { FormControl, FormField, FormItem } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { IOrderServiceContext } from '@/services/OrderService/types';
import BigNumber from 'bignumber.js';
import React, { FC } from 'react';

const HyperTWAP: FC<{
  form: IOrderServiceContext['form'];
}> = ({ form }) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="mt-1 text-sm text-slate-300">Running Time (5m - 24h)</div>
      <div className="flex items-center gap-3">
        <AmountInput
          size="sm"
          form={form}
          name="hyperliquid.twap.hours"
          inputClassName="text-sm"
          onChange={(value) => {
            form.setValue('hyperliquid.twap.hours', value);
          }}
          title="Hours"
          placeholder="0.0"
          isAllowed={(values) => {
            if (values.value === '' || values.value === undefined) {
              return true;
            }
            return (
              Number(values.value) > 0 &&
              Number(values.value) <= 24 &&
              (BigNumber(values.value).decimalPlaces() ?? 0) <= 0
            );
          }}
        />
        <AmountInput
          size="sm"
          form={form}
          name="hyperliquid.twap.minutes"
          onChange={(value) => {
            form.setValue('hyperliquid.twap.minutes', value);
          }}
          title="Minutes"
          placeholder="0.0"
          inputClassName="text-sm"
          isAllowed={(values) => {
            if (values.value === '' || values.value === undefined) {
              return true;
            }
            return (
              Number(values.value) > 0 &&
              Number(values.value) <= 60 &&
              (BigNumber(values.value).decimalPlaces() ?? 0) <= 0
            );
          }}
        />
      </div>
      <FormField
        control={form.control}
        name={`hyperliquid.twap.randomize`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <div className="flex w-fit items-center gap-2">
                <Checkbox
                  checked={field.value}
                  id="randomize"
                  onCheckedChange={field.onChange}
                  className="size-3! cursor-pointer rounded-xs!"
                />
                <label
                  className={cn(
                    'cursor-pointer text-sm',
                    field.value ? 'text-slate-50' : 'text-slate-500',
                  )}
                  htmlFor="randomize"
                >
                  Randomize
                </label>
              </div>
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
};

export default HyperTWAP;
