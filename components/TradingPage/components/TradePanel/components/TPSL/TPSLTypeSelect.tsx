import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import React, { FC, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { FormItem } from '@/components/ui/form';
import { FormField } from '@/components/ui/form';
import { FormControl } from '@/components/ui/form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { cn } from '@/lib/utils';

const TPSLTypeSelect: FC<{
  mode: 'tp' | 'sl';
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  triggerClassName?: string;
}> = ({ mode, form, triggerClassName }) => {
  const currentType = form.watch(
    mode === 'tp' ? 'tpsl.tp.valueType' : 'tpsl.sl.valueType',
  );

  const handleTypeChange = useCallback(
    (value: string) => {
      form.setValue('tpsl.tp.valueType', value as 'price' | 'percent');
      form.setValue('tpsl.sl.valueType', value as 'price' | 'percent');
    },
    [form],
  );

  return (
    <FormField
      control={form.control}
      name={`tpsl.${mode}.valueType`}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <Select value={field.value} onValueChange={handleTypeChange}>
              <SelectTrigger
                className={cn(
                  'h-auto! border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none',
                  triggerClassName,
                )}
              >
                <div className="flex items-center gap-1">
                  {currentType === 'price' ? '$' : '%'}
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price">$</SelectItem>
                <SelectItem value="percent">%</SelectItem>
              </SelectContent>
            </Select>
          </FormControl>
        </FormItem>
      )}
    />
  );
};

export default TPSLTypeSelect;
