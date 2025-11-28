import { FormControl } from '@/components/ui/form';
import { FormField } from '@/components/ui/form';
import { FormItem } from '@/components/ui/form';
import React, { FC } from 'react';
import { NumericFormat } from 'react-number-format';
import { filterSchema } from './formSchema';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { FieldPath } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { useTranslations } from 'next-intl';

const NumberInput: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  name: FieldPath<z.infer<typeof filterSchema>>;
  min?: number;
  max?: number;
  placeholder?: string;
  suffix?: string;
}> = ({ form, name, max, min, placeholder, suffix }) => {
  const t = useTranslations();
  return (
    <FormField
      control={form.control}
      name={name}
      key={name}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <div className="relative">
              <NumericFormat
                value={field.value as number}
                onValueChange={(values, source) => {
                  if (source.source === 'prop') {
                    return;
                  }
                  field.onChange(values.value);
                }}
                isAllowed={(values) => {
                  const { floatValue } = values;
                  if (typeof floatValue !== 'number') {
                    return true;
                  }
                  if (typeof max === 'number' && floatValue > max) {
                    return false;
                  }
                  if (typeof min === 'number' && floatValue < min) {
                    return false;
                  }
                  return true;
                }}
                className="w-full rounded-md bg-black/40"
                customInput={Input}
                thousandSeparator
                placeholder={placeholder ? t(placeholder) : undefined}
              />
              {suffix && (
                <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                  {suffix}
                </span>
              )}
            </div>
          </FormControl>
        </FormItem>
      )}
    />
  );
};

export default NumberInput;
