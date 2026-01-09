import React, { FC, useCallback, useRef } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { FieldPath, UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import { RefreshCw } from 'lucide-react';
import AmountInput from '@/components/AmountInput';
import SliderInput from './SliderInput';
import Slider from './Slider';
import { Button } from '@/components/ui/button';

const BasePriceInput: FC<{
  title: React.ReactNode;
  name: FieldPath<z.infer<typeof orderSchema>>;
  sliderName?: FieldPath<z.infer<typeof orderSchema>>;
  sliderInputName?: FieldPath<z.infer<typeof orderSchema>>;
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  showSlider: boolean;
  supportMarketCap: boolean;
  onClickMid?: (e: React.MouseEvent) => void;
  validator?: (value: string) => boolean;
  onInputTypeChange?: () => void;
  onInputChange: (value: NumberFormatValues, source: SourceInfo) => void;
  onSliderChange?: (value: string) => void;
  onSliderInputChange?: (
    values: NumberFormatValues,
    source: SourceInfo,
  ) => void;
}> = ({
  title,
  name,
  sliderName,
  sliderInputName,
  form,
  showSlider,
  supportMarketCap,
  onClickMid,
  validator,
  onInputTypeChange,
  onInputChange,
  onSliderChange,
  onSliderInputChange,
}) => {
  const isInputEditing = useRef(false);

  const handleSliderChange = useCallback(
    (value: string) => {
      if (isInputEditing.current) {
        return;
      }
      onSliderChange?.(value);
    },
    [onSliderChange],
  );
  const handleSliderInputChange = useCallback(
    (values: NumberFormatValues, source: SourceInfo) => {
      if (isInputEditing.current) {
        return;
      }
      onSliderInputChange?.(values, source);
    },
    [onSliderInputChange],
  );

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        size="sm"
        className="gap-2 rounded-lg border border-white/5 bg-black/40 py-3"
        title={
          <div
            onClick={onInputTypeChange}
            className="flex cursor-pointer items-center gap-1 text-xs text-slate-500 transition-colors duration-200 hover:text-slate-50"
          >
            <span>{title}</span>
            {supportMarketCap && <RefreshCw className="size-2.5" />}
          </div>
        }
        inputClassName="text-base"
        form={form}
        prefix="$"
        key={name}
        name={name}
        onValueChange={onInputChange}
        suffix={
          onClickMid && (
            <Button
              variant="blue"
              onClick={onClickMid}
              className="h-5.5 cursor-pointer px-2 text-xs"
            >
              Mid
            </Button>
          )
        }
        min={0}
        placeholder="0.0"
        onFocus={() => {
          isInputEditing.current = true;
        }}
        onBlur={() => {
          isInputEditing.current = false;
        }}
        isAllowed={validator ? (values) => validator(values.value) : undefined}
      />

      {showSlider && (
        <div className="flex w-full items-center justify-between gap-4 overflow-hidden">
          <SliderInput
            name={sliderInputName!}
            form={form}
            onSliderInputChange={handleSliderInputChange}
          />
          <Slider
            name={sliderName!}
            form={form}
            onSliderChange={handleSliderChange}
          />
        </div>
      )}
    </div>
  );
};

export default BasePriceInput;
