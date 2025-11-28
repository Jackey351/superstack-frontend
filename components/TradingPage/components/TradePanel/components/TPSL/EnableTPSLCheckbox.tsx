import React, { FC } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { orderSchema } from '@/services/OrderService/formSchema';
import { FormField, FormItem } from '@/components/ui/form';
import { FormControl } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

const EnableTPSLCheckbox: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
}> = ({ form }) => {
  const t = useTranslations();

  return (
    <FormField
      control={form.control}
      name={`enableTPSL`}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <div className="flex w-fit items-center gap-2">
              <Checkbox
                checked={field.value}
                id="enableTPSL"
                onCheckedChange={field.onChange}
                className="size-3! cursor-pointer rounded-xs!"
              />
              <label
                className={cn(
                  'cursor-pointer text-sm',
                  field.value ? 'text-slate-50' : 'text-slate-500',
                )}
                htmlFor="enableTPSL"
              >
                {t('Take Profit / Stop Loss')}
              </label>
            </div>
          </FormControl>
        </FormItem>
      )}
    />
  );
};

export default EnableTPSLCheckbox;
