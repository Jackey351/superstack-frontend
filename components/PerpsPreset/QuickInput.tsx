import React, { FC, useCallback } from 'react';
import { perpsPresetFormSchema } from './formSchema';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
// import { RefreshCw } from 'lucide-react';
import { FormControl, FormItem } from '../ui/form';
import { FormField } from '../ui/form';
import { NumericFormat } from 'react-number-format';
import { useTranslations } from 'next-intl';

const QuickInput: FC<{
  form: UseFormReturn<z.infer<typeof perpsPresetFormSchema>>;
  onSubmit: () => void;
}> = ({ form, onSubmit }) => {
  const t = useTranslations();
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        onSubmit();
      }
    },
    [onSubmit],
  );

  const config = [
    {
      name: 'quickInputAmount.fields.one' as const,
      value: form.getValues().quickInputAmount.fields.one,
    },
    {
      name: 'quickInputAmount.fields.two' as const,
      value: form.getValues().quickInputAmount.fields.two,
    },
    {
      name: 'quickInputAmount.fields.three' as const,
      value: form.getValues().quickInputAmount.fields.three,
    },
    {
      name: 'quickInputAmount.fields.four' as const,
      value: form.getValues().quickInputAmount.fields.four,
    },
  ];

  return (
    <div className="mt-3 mb-4 flex flex-col gap-2 border-b px-4 pb-4">
      <div className="flex flex-row gap-2 text-xs">
        <div className="flex w-full items-center justify-between text-sm">
          {t('Presets')}
        </div>
        {/* <div className="flex flex-row gap-2 items-center text-slate-500 text-sm">
          <span>USD</span>
        </div> */}
      </div>
      <div className="flex flex-row gap-2">
        {config.map((i) => (
          <div
            key={i.name}
            className="border-dark-900 bg-dark-950 flex h-full flex-1 cursor-pointer flex-row items-center justify-center rounded-md border"
          >
            <FormField
              control={form.control}
              name={i.name}
              key={i.name}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <NumericFormat
                      value={field.value}
                      onValueChange={(values, sourceInfo) => {
                        if (sourceInfo.source === 'event') {
                          field.onChange(values.value);
                        }
                      }}
                      isAllowed={(values) => {
                        const { floatValue } = values;
                        return typeof floatValue === 'number'
                          ? floatValue >= 0
                          : true;
                      }}
                      prefix="$"
                      thousandSeparator
                      className="placeholder:font-regular flex h-7 w-full flex-row items-center justify-center bg-transparent px-2 text-center font-mono text-xs leading-4 placeholder:text-xs placeholder:leading-4 placeholder:text-slate-500 focus:outline-none"
                      placeholder="0.0"
                      onKeyDown={handleKeyDown}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuickInput;
