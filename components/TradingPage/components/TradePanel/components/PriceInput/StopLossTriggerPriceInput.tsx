import React, { FC, useCallback } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import BasePriceInput from './BasePriceInput';

const StopLossTriggerPriceInput: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  onClickMid?: (e: React.MouseEvent) => void;
  validator?: (value: string) => boolean;
  onStopLossTriggerPriceChange: (value: string) => void;
}> = ({ form, onClickMid, validator, onStopLossTriggerPriceChange }) => {
  const handleInputChange = useCallback(
    (value: NumberFormatValues, source: SourceInfo) => {
      if (source.source === 'prop') {
        return;
      }
      onStopLossTriggerPriceChange(value.value);
    },
    [onStopLossTriggerPriceChange],
  );

  return (
    <BasePriceInput
      title="Stop Price"
      name="tpsl.sl.triggerPriceInUSD"
      form={form}
      showSlider={false}
      supportMarketCap={false}
      onClickMid={onClickMid}
      validator={validator}
      onInputChange={handleInputChange}
    />
  );
};

export default StopLossTriggerPriceInput;
