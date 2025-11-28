import AmountInput from '@/components/AmountInput';
import React, { FC } from 'react';
import { FieldPath, UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import { NumberFormatValues, SourceInfo } from 'react-number-format';

const SliderInput: FC<{
  name: FieldPath<z.infer<typeof orderSchema>>;
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  onSliderInputChange: (values: NumberFormatValues, source: SourceInfo) => void;
}> = ({ name, form, onSliderInputChange }) => {
  return (
    <AmountInput
      form={form}
      key={name}
      name={name}
      onValueChange={onSliderInputChange}
      placeholder="0.0"
      suffix="%"
      min={-100}
      className="flex-[0_0_64px] px-2 py-1"
      inputClassName="text-xs text-center"
      suffixClassName="text-xs"
    />
  );
};

export default SliderInput;
