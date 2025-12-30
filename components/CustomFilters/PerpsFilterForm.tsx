import React, { FC } from 'react';
import NumberInput from './NumberInput';
import { UseFormReturn } from 'react-hook-form';
import { filterSchema } from './formSchema';
import { z } from 'zod';
import { useAtomValue } from 'jotai';
import { selectedTimeframeAtom } from '@/app/perps/components/Filters/TimeframeSelector';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { MarketIcon } from '@/components/MarketIcon/MarketIcon';
import { FilterType } from './index';

const DEPLOYERS = [
  { label: 'All', value: 'all' },
  { label: 'Hyperliquid', value: 'hyperliquid' },
  { label: 'XYZ', value: 'xyz' },
  { label: 'Ventuals', value: 'vntl' },
  { label: 'Felix', value: 'flx' },
  { label: 'Hyena', value: 'hyna' },
];
const PerpsFilterForm: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  filterType?: FilterType;
}> = ({ form, filterType = 'perps' }) => {
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const t = useTranslations();

  // Use the appropriate field prefix based on filterType
  const fieldPrefix = filterType === 'stocks' ? 'stocks' : 'perps';

  return (
    <div className="flex flex-col gap-5 px-4 py-3">
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">
          {timeframe} {t('Change')}
        </div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name={`${fieldPrefix}.changePercent.min`}
            placeholder="Min"
            suffix="%"
          />
          <NumberInput
            form={form}
            name={`${fieldPrefix}.changePercent.max`}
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
            name={`${fieldPrefix}.volumePercent.min`}
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name={`${fieldPrefix}.volumePercent.max`}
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
            name={`${fieldPrefix}.funding.min`}
            placeholder="Min"
            suffix="%"
          />
          <NumberInput
            form={form}
            name={`${fieldPrefix}.funding.max`}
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
            name={`${fieldPrefix}.openInterestUsd.min`}
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name={`${fieldPrefix}.openInterestUsd.max`}
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Deployer')}</div>
        <div className="grid grid-cols-3 gap-2">
          {DEPLOYERS.map((deployer) => {
            const currentDeployer = form.watch(
              `${fieldPrefix}.deployer` as 'perps.deployer' | 'stocks.deployer',
            );
            return (
              <button
                key={deployer.value}
                type="button"
                onClick={() =>
                  form.setValue(
                    `${fieldPrefix}.deployer` as
                      | 'perps.deployer'
                      | 'stocks.deployer',
                    deployer.value,
                  )
                }
                className={cn(
                  'flex h-10 cursor-pointer items-center gap-2 rounded-[8px] border border-transparent px-2 text-sm text-slate-500 transition-colors',
                  currentDeployer === deployer.value &&
                    'bg-white-300 border-white-100 border text-slate-50',
                )}
              >
                {deployer.value !== 'all' && (
                  <MarketIcon chain={deployer.value} className="size-4" />
                )}
                {deployer.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PerpsFilterForm;
