import React, { FC, useCallback } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import BasePriceInput from './BasePriceInput';
import { useTranslations } from 'next-intl';

const TPSLTriggerPriceInput: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  onClickMid?: (e: React.MouseEvent) => void;
  validator?: (value: string) => boolean;
  onTPSLTriggerPriceChange: (value: string) => void;
  mode: 'tp' | 'sl';
}> = ({ form, onClickMid, validator, onTPSLTriggerPriceChange, mode }) => {
  const t = useTranslations();
  const handleInputChange = useCallback(
    (value: NumberFormatValues, source: SourceInfo) => {
      if (source.source === 'prop') {
        return;
      }
      onTPSLTriggerPriceChange(value.value);
    },
    [onTPSLTriggerPriceChange],
  );

  return (
    <BasePriceInput
      title={mode === 'tp' ? t('Take Price') : t('Stop Price')}
      name={`tpsl.${mode}.triggerPriceInUSD`}
      form={form}
      showSlider={false}
      supportMarketCap={false}
      onClickMid={onClickMid}
      validator={validator}
      onInputChange={handleInputChange}
    />
  );
};

export default TPSLTriggerPriceInput;
