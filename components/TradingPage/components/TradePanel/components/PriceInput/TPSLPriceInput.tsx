import React, { FC, useCallback } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import BasePriceInput from './BasePriceInput';
import { useTranslations } from 'next-intl';

const TPSLPriceInput: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  onClickMid?: (e: React.MouseEvent) => void;
  validator?: (value: string) => boolean;
  onTPSLPriceChange: (value: string) => void;
  mode: 'tp' | 'sl';
}> = ({ form, onClickMid, validator, onTPSLPriceChange, mode }) => {
  const t = useTranslations();
  const handleInputChange = useCallback(
    (value: NumberFormatValues, source: SourceInfo) => {
      if (source.source === 'prop') {
        return;
      }
      onTPSLPriceChange(value.value);
    },
    [onTPSLPriceChange],
  );

  return (
    <BasePriceInput
      title={t('Price')}
      name={`tpsl.${mode}.priceInUSD`}
      form={form}
      showSlider={false}
      supportMarketCap={false}
      onClickMid={onClickMid}
      validator={validator}
      onInputChange={handleInputChange}
    />
  );
};

export default TPSLPriceInput;
