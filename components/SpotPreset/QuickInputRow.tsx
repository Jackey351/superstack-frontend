import React, { FC, useCallback } from 'react';
import { spotPresetFormSchema, SpotPresetSide } from './formSchema';
import { FieldPath, UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { FormControl, FormItem } from '../ui/form';
import { FormField } from '../ui/form';
import { NumericFormat } from 'react-number-format';

const QuickInputRow: FC<{
  title: string;
  inputs: Array<{
    name: string;
    value: string;
    isPercent: boolean;
  }>;
  side: SpotPresetSide;
  form: UseFormReturn<z.infer<typeof spotPresetFormSchema>>;
  onSubmit: () => void;
}> = ({ title, inputs, side, form, onSubmit }) => {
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

  return (
    <div className="flex flex-col gap-2 p-4">
      <div className="flex flex-row gap-2 text-xs">
        <div className="flex w-full items-center justify-between text-sm">
          {title}
        </div>
        {side === SpotPresetSide.BUY ? (
          <div className="flex flex-row items-center gap-2 text-sm text-slate-500">
            {/* <span>USD</span> */}
          </div>
        ) : (
          <div className="flex flex-row items-center gap-2 text-sm text-slate-500">
            {/* <span>{usePercent ? '%' : 'USD'}</span> */}
            {/* <RefreshCw className="size-3 cursor-pointer hover:text-slate-50 transition-colors duration-200" onClick={handlePercentChange} /> */}
          </div>
        )}
      </div>
      <div className="flex flex-row gap-2">
        {inputs.map((i) => (
          <div
            key={i.name}
            className="border-white-200 flex h-full flex-1 cursor-pointer flex-row items-center justify-center rounded-lg border bg-black/40"
          >
            <FormField
              control={form.control}
              name={i.name as FieldPath<z.infer<typeof spotPresetFormSchema>>}
              key={i.name}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <NumericFormat
                      value={field.value as string}
                      onValueChange={(values, sourceInfo) => {
                        if (sourceInfo.source === 'event') {
                          field.onChange(values.value);
                        }
                      }}
                      onKeyDown={handleKeyDown}
                      isAllowed={(values) => {
                        const { floatValue } = values;
                        return typeof floatValue === 'number'
                          ? floatValue >= 0 &&
                              (i.isPercent ? floatValue <= 100 : true)
                          : true;
                      }}
                      prefix={i.isPercent ? '' : '$'}
                      thousandSeparator
                      className="placeholder:font-regular flex h-9 w-full flex-row items-center justify-center bg-transparent px-2 text-center font-mono text-xs leading-4 placeholder:text-xs placeholder:leading-4 placeholder:text-slate-500 focus:outline-none"
                      placeholder="0.0"
                      suffix={i.isPercent ? '%' : undefined}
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

export default QuickInputRow;
