import React, { FC } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { filterSchema, TrenchModeTab } from './formSchema';
import { z } from 'zod';
import { useSocialsFormConfig } from './useSocialsFormConfig';
import { FormControl } from '@/components/ui/form';
import { FormField } from '@/components/ui/form';
import { FormItem } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

const SocialsForm: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  type: TrenchModeTab;
  className?: string;
}> = ({ form, type, className }) => {
  const { socialsFields } = useSocialsFormConfig(type);

  return (
    <div className={cn('flex flex-col gap-4 px-4 py-3', className)}>
      {socialsFields.map((i) => (
        <FormField
          control={form.control}
          name={i.name}
          key={i.name}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="flex items-center gap-2">
                  <Checkbox
                    {...field}
                    id={`${type}.dexPaid`}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="!rounded-xs"
                  />
                  <label htmlFor={i.name} className="text-sm">
                    {i.label}
                  </label>
                </div>
              </FormControl>
            </FormItem>
          )}
        />
      ))}
    </div>
  );
};

export default SocialsForm;
