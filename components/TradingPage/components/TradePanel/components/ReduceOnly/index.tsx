import React, { FC } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { orderSchema } from '@/services/OrderService/formSchema';
import { FormControl, FormField, FormItem } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

const ReduceOnly: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
}> = ({ form }) => {
  const t = useTranslations();

  return (
    <FormField
      control={form.control}
      name={`hyperliquid.reduceOnly`}
      render={({ field }) => {
        return (
          <FormItem>
            <FormControl>
              <div className="flex w-fit items-center gap-2">
                <Checkbox
                  checked={field.value}
                  id="reduceOnly"
                  onCheckedChange={field.onChange}
                  className="size-3! cursor-pointer rounded-xs!"
                />
                <label
                  className={cn(
                    'cursor-pointer text-sm',
                    field.value ? 'text-slate-50' : 'text-slate-500',
                  )}
                  htmlFor="reduceOnly"
                >
                  {t('Reduce Only')}
                </label>
              </div>
            </FormControl>
          </FormItem>
        );
      }}
    />
  );
};

export default ReduceOnly;
