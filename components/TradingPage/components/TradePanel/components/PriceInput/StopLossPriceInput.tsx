import React, { FC, useCallback } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import BasePriceInput from './BasePriceInput';

const StopLossPriceInput: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  onClickMid?: (e: React.MouseEvent) => void;
  validator?: (value: string) => boolean;
  onStopLossPriceChange: (value: string) => void;
}> = ({ form, onClickMid, validator, onStopLossPriceChange }) => {
  const handleInputChange = useCallback(
    (value: NumberFormatValues, source: SourceInfo) => {
      if (source.source === 'prop') {
        return;
      }
      onStopLossPriceChange(value.value);
    },
    [onStopLossPriceChange],
  );

  return (
    <BasePriceInput
      title="Price"
      name="tpsl.sl.priceInUSD"
      form={form}
      showSlider={false}
      supportMarketCap={false}
      onClickMid={onClickMid}
      validator={validator}
      onInputChange={handleInputChange}
    />
  );
};

export default StopLossPriceInput;
