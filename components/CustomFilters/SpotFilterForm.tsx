import React, { FC } from 'react';
import NumberInput from './NumberInput';
import { UseFormReturn } from 'react-hook-form';
import { filterSchema } from './formSchema';
import { z } from 'zod';
import { useAtomValue } from 'jotai';
import { spotTimeframeAtom } from '@/app/markets/crypto/hooks/useSpotTableData';
import { useTranslations } from 'next-intl';
const SpotFilterForm: FC<{
  form: UseFormReturn<z.infer<typeof filterSchema>>;
}> = ({ form }) => {
  const spotTimeframe = useAtomValue(spotTimeframeAtom);
  const t = useTranslations();
  return (
    <div className="flex flex-col gap-5 px-4 py-3">
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Market Cap')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.mcap.min"
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.mcap.max"
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">
          {spotTimeframe} {t('Change')}
        </div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.changePercent.min"
            placeholder="Min"
            suffix="%"
            max={100}
            min={-100}
          />
          <NumberInput
            form={form}
            name="spots.changePercent.max"
            placeholder="Max"
            suffix="%"
            max={100}
            min={-100}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">
          {spotTimeframe} {t('Volume')}
        </div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.volume.min"
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.volume.max"
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Liquidity')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.liquidity.min"
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.liquidity.max"
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('FDV')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.fdv.min"
            placeholder="Min"
            suffix="$"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.fdv.max"
            placeholder="Max"
            suffix="$"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Txns')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.txns.min"
            placeholder="Min"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.txns.max"
            placeholder="Max"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Buys')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.buys.min"
            placeholder="Min"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.buys.max"
            placeholder="Max"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Sells')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.sells.min"
            placeholder="Min"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.sells.max"
            placeholder="Max"
            min={0}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-100">{t('Makers')}</div>
        <div className="flex flex-row gap-2">
          <NumberInput
            form={form}
            name="spots.makers.min"
            placeholder="Min"
            min={0}
          />
          <NumberInput
            form={form}
            name="spots.makers.max"
            placeholder="Max"
            min={0}
          />
        </div>
      </div>
    </div>
  );
};

export default SpotFilterForm;
