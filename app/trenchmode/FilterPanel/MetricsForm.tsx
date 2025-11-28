import React, { FC } from 'react';
import NumberInput from './NumberInput';
import { UseFormReturn } from 'react-hook-form';
import { filterSchema, TrenchModeTab } from './formSchema';
import { z } from 'zod';
import { useMetricsFormConfig } from './useMetricsFormConfig';
import { cn } from '@/lib/utils';

const MetricsForm: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  type: TrenchModeTab;
  className?: string;
}> = ({ form, type, className }) => {
  const { metricsFields } = useMetricsFormConfig(type);

  return (
    <div className={cn('flex flex-col gap-5 px-4 py-3', className)}>
      {metricsFields.map((i) => (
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

export default MetricsForm;
