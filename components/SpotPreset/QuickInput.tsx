import React, { FC, useRef, useEffect } from 'react';
import { spotPresetFormSchema, SpotPresetSide } from './formSchema';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import QuickInputRow from './QuickInputRow';
import { motion, AnimatePresence } from 'framer-motion';

type FieldType = 'one' | 'two' | 'three' | 'four';
type PresetData = z.infer<typeof spotPresetFormSchema>['P1'];
type PresetName = keyof Pick<
  z.infer<typeof spotPresetFormSchema>,
  'P1' | 'P2' | 'P3' | 'P4'
>;

const getBuyFieldValue = (
  presetData: PresetData,
  isPerps: boolean,
  field: FieldType,
) => {
  const inputType = isPerps
    ? presetData.longInputAmount
    : presetData.buyInputAmount;
  return inputType.fields[field];
};

const getBuyFieldName = (
  currentPreset: PresetName,
  isPerps: boolean,
  field: FieldType,
) => {
  if (isPerps) {
    return `${currentPreset}.longInputAmount.fields.${field}` as const;
  }
  return `${currentPreset}.buyInputAmount.fields.${field}` as const;
};

const getSellFieldValue = (
  presetData: PresetData,
  usePercent: boolean,
  field: FieldType,
) => {
  return usePercent
    ? presetData.sellPercentAmount[field]
    : presetData.shortInputAmount.fields[field];
};

const getSellFieldName = (
  currentPreset: PresetName,
  usePercent: boolean,
  field: FieldType,
) => {
  return usePercent
    ? (`${currentPreset}.sellPercentAmount.${field}` as `${PresetName}.sellPercentAmount.${FieldType}`)
    : (`${currentPreset}.shortInputAmount.fields.${field}` as `${PresetName}.shortInputAmount.fields.${FieldType}`);
};

const QuickInput: FC<{
  side: SpotPresetSide;
  form: UseFormReturn<z.infer<typeof spotPresetFormSchema>>;
  onSubmit: () => void;
  isPerps: boolean;
}> = ({ side, form, onSubmit, isPerps }) => {
  const t = useTranslations();
  const isInitialRender = useRef(true);

  const currentPreset = form.getValues().currentPreset;
  const presetData = form.getValues()[currentPreset];

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
    }
  }, [isPerps]);

  const fields: FieldType[] = ['one', 'two', 'three', 'four'];

  const buyConfig = fields.map((field) => ({
    name: getBuyFieldName(currentPreset, isPerps, field),
    value: getBuyFieldValue(presetData, isPerps, field),
    isPercent: false,
  }));

  const sellConfig = fields.map((field) => ({
    name: getSellFieldName(currentPreset, !isPerps, field),
    value: getSellFieldValue(presetData, !isPerps, field),
    isPercent: !isPerps,
  }));

  return (
    <>
      <motion.div>
        <QuickInputRow
          title={
            side === SpotPresetSide.BUY
              ? isPerps
                ? t('Long Amounts')
                : t('Buy Amounts')
              : isPerps
                ? t('Short Amounts')
                : t('Sell Amounts')
          }
          inputs={side === SpotPresetSide.BUY ? buyConfig : sellConfig}
          side={side}
          form={form}
          onSubmit={onSubmit}
        />
      </motion.div>
      <AnimatePresence mode="wait">
        {isPerps && (
          <motion.div
            initial={
              isInitialRender.current && isPerps
                ? { opacity: 1, height: 'auto' } // No height animation on initial render
                : { opacity: 0, height: 0 }
            }
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30,
              mass: 0.5,
            }}
          >
            <QuickInputRow
              title={t('Close Amounts')}
              inputs={fields.map((field) => ({
                name: `${currentPreset}.closeLongPercentAmount.${field}`,
                value: presetData.closeLongPercentAmount[field],
                isPercent: true,
              }))}
              side={side}
              form={form}
              onSubmit={onSubmit}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default QuickInput;
