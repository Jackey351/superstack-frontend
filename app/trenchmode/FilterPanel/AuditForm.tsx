import React, { FC } from 'react';
import NumberInput from './NumberInput';
import { UseFormReturn } from 'react-hook-form';
import { filterSchema, TrenchModeTab } from './formSchema';
import { z } from 'zod';
// import { FormField } from '@/components/ui/form';
// import { FormItem } from '@/components/ui/form';
// import { FormControl } from '@/components/ui/form';
// import { Checkbox } from '@/components/ui/checkbox';
import { useAuditFormConfig } from './useAuditFormConfig';
import { cn } from '@/lib/utils';
const AuditForm: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  type: TrenchModeTab;
  className?: string;
}> = ({ form, type, className }) => {
  const { auditFields } = useAuditFormConfig(type);

  return (
    <div className={cn('flex flex-col gap-5 px-4 py-4', className)}>
      {/* <div className="flex flex-col gap-2 pb-2">
        <FormField
          control={form.control}
          name={`${type}.dexPaid`}
          key={`${type}.dexPaid`}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="flex items-center gap-2">
                  <Checkbox
                    {...field}
                    id={`${type}.dexPaid`}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <label htmlFor={`${type}.dexPaid`} className="text-sm">
                    DEX Paid
                  </label>
                </div>
              </FormControl>
            </FormItem>
          )}
        />
      </div> */}
      {auditFields.map((i) => (
        <div className="flex flex-col gap-2" key={i.name}>
          <div className="text-sm text-slate-100">{i.name}</div>
          <div className="flex flex-row gap-2">
            <NumberInput
              form={form}
              name={i.min.name}
              placeholder="Min"
              max={i.min.max}
              suffix={i.min.suffix}
            />
            <NumberInput
              form={form}
              name={i.max.name}
              placeholder="Max"
              max={i.max.max}
              suffix={i.max.suffix}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default AuditForm;
