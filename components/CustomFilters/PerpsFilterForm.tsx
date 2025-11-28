import React, { FC } from 'react';
import NumberInput from './NumberInput';
import { UseFormReturn } from 'react-hook-form';
import { filterSchema } from './formSchema';
import { z } from 'zod';
import { useAtomValue } from 'jotai';
import { selectedTimeframeAtom } from '@/app/perps/components/Filters/TimeframeSelector';
import { useTranslations } from 'next-intl';
const PerpsFilterForm: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
}> = ({ form }) => {
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const t = useTranslations();

  return (
    <div className="flex flex-col gap-5 px-4 py-3">
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">
          {timeframe} {t('Change')}
        </div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="perps.changePercent.min"
            placeholder="Min"
            suffix="%"
          />
          <NumberInput
            form={form}
            name="perps.changePercent.max"
            placeholder="Max"
            suffix="%"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">
          {timeframe} {t('Volume')}
        </div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="perps.volumePercent.min"
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name="perps.volumePercent.max"
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('8h Funding')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="perps.funding.min"
            placeholder="Min"
            suffix="%"
          />
          <NumberInput
            form={form}
            name="perps.funding.max"
            placeholder="Max"
            suffix="%"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Open Interest')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="perps.openInterestUsd.min"
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name="perps.openInterestUsd.max"
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
    </div>
  );
};

export default PerpsFilterForm;
