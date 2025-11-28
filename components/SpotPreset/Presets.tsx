import React, { FC, useCallback } from 'react';
import { spotPresetFormSchema, SpotPresetSide } from './formSchema';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import AmountInput from '../AmountInput';
import SolIcon from '@/public/sol_black_bg.webp';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import { IS_PROD_ENV, IS_UAT_ENV } from '@/constants';

const Presets: FC<{
  side: SpotPresetSide;
  form: UseFormReturn<z.infer<typeof spotPresetFormSchema>>;
  onSubmit: () => void;
  isPerps: boolean;
}> = ({ side, form, onSubmit, isPerps }) => {
  const t = useTranslations();
  const currentPreset = form.watch(`currentPreset`);

  const handleValueKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      }
    },
    [onSubmit],
  );

  // const handleMevReductionChange = useCallback(
  //   (enabled: boolean) => (e: React.MouseEvent) => {
  //     e.preventDefault();
  //     e.stopPropagation();
  //     const key = `${currentPreset}.${side}.mevReduction` as const;
  //     form.setValue(key, enabled);
  //   },
  //   [currentPreset, form, side]
  // );

  return (
    <div className="flex w-full items-stretch gap-2 px-3 pt-4 pb-2">
      <div className="flex-1">
        <AmountInput
          title={t('Max Slippage')}
          form={form}
          onChange={(v) =>
            form.setValue(
              `${currentPreset}.fields.${side}.${isPerps ? 'perpsSlippage' : 'spotSlippage'}`,
              v,
            )
          }
          name={`${currentPreset}.fields.${side}.${isPerps ? 'perpsSlippage' : 'spotSlippage'}`}
          key={`${currentPreset}.fields.${side}.${isPerps ? 'perpsSlippage' : 'spotSlippage'}`}
          suffix={<span className="h-5 leading-5 text-slate-500">%</span>}
          max={100}
          onKeyDown={handleValueKeyPress}
          min={0}
          decimalScale={2}
          isAllowed={(values) => {
            const { floatValue } = values;
            if (typeof floatValue !== 'number') {
              return true;
            }
            const value = BigNumber(floatValue);
            if (value.isGreaterThan(100) || value.isLessThan(0)) {
              return false;
            }
            const decimal = value.decimalPlaces() ?? 0;
            if (decimal > 2) {
              return false;
            }
            return true;
          }}
          placeholder="0.0"
          className="border-white-200 h-full rounded-lg bg-black/40 p-3"
        />
      </div>
      {!isPerps && !IS_PROD_ENV && !IS_UAT_ENV && (
        <div className="flex-1">
          <AmountInput
            title={t('Priority Fee')}
            form={form}
            onChange={(v) =>
              form.setValue(`${currentPreset}.fields.${side}.priority`, v)
            }
            name={`${currentPreset}.fields.${side}.priority`}
            key={`${currentPreset}.fields.${side}.priority`}
            suffix={<Image src={SolIcon} alt="sol" className="size-5" />}
            placeholder="0.0"
            className="border-white-200 h-full rounded-lg bg-black/40 p-3"
            onKeyDown={handleValueKeyPress}
          />
        </div>
      )}
      {/* <AmountInput
        title="Bribe"
        form={form}
        name={`${currentPreset}.${side}.bribe`}
        key={`${currentPreset}.${side}.bribe`}
        suffix={<SolIcon className="size-4" />}
        placeholder="0.0"
      /> */}
      {/* <div className="flex w-full flex-col gap-2 border border-dark-900 rounded-md bg-dark-950 p-3">
        <div className="flex flex-row w-full h-3 justify-between items-center text-xs text-slate-500">
          MEV Protection
        </div>
        <div className="flex flex-row w-full justify-between items-center gap-2">
          <Button
            variant={!currentPresetValues[side].mevReduction ? 'sell' : 'ghost'}
            className={cn(
              "flex-1 rounded-md h-8",
              currentPresetValues[side].mevReduction && 'text-slate-500'
            )}
            onClick={handleMevReductionChange(false)}
          >
            Disable
          </Button>
          <Button
            variant={currentPresetValues[side].mevReduction ? 'buy' : 'ghost'}
            className={cn(
              "flex-1 rounded-md h-8",
              !currentPresetValues[side].mevReduction && 'text-slate-500'
            )}
            onClick={handleMevReductionChange(true)}
          >
            Enable
          </Button>
        </div>
      </div> */}
    </div>
  );
};

export default Presets;
