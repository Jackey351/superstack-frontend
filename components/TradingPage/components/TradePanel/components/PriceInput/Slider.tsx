import { FormControl, FormField, FormItem } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';
import { FieldPath, UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import { Slider as SliderBase } from '@/components/ui/slider';

const Slider: FC<{
  name: FieldPath<z.infer<typeof orderSchema>>;
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  onSliderChange: (value: string) => void;
}> = ({ name, form, onSliderChange }) => {
  const value = form.watch(name);

  return (
    <div className="mt-3 w-full flex-1">
      <FormField
        control={form.control}
        key={name}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <div className="relative">
                {/* Base track */}
                <div className="bg-dark-800 absolute top-1/2 h-[1px] w-full -translate-y-1/2"></div>

                {/* Highlighted range - dynamically sized based on value */}
                {Number(field.value) >= 0 ? (
                  <div
                    className="bg-brand-primary absolute top-1/2 left-1/2 h-[1px] -translate-y-1/2"
                    style={{ width: `${Number(field.value) / 2}%` }}
                  ></div>
                ) : (
                  <div
                    className="bg-brand-primary absolute top-1/2 h-[1px] -translate-y-1/2"
                    style={{
                      right: '50%',
                      width: `${Math.abs(Number(field.value)) / 2}%`,
                    }}
                  ></div>
                )}

                {/* Actual slider with transparent track */}
                <SliderBase
                  {...field}
                  value={[Number(field.value)]}
                  onValueChange={(v) => onSliderChange(v[0].toString())}
                  min={-100}
                  max={100}
                  step={1}
                  className={cn(
                    'z-10 h-[1px]! bg-transparent!',
                    '[&_[data-slot="slider-track"]]:h-[1px]! [&_[data-slot="slider-track"]]:bg-transparent!',
                    '[&_[data-slot="slider-range"]]:bg-transparent!',
                    '[&_[data-slot="slider-thumb"]]:bg-brand-primary! [&_[data-slot="slider-thumb"]]:size-3! [&_[data-slot="slider-thumb"]]:cursor-pointer! [&_[data-slot="slider-thumb"]]:rounded-full! [&_[data-slot="slider-thumb"]]:border-none!',
                  )}
                />
              </div>
            </FormControl>
          </FormItem>
        )}
      />
      <div className="relative top-[-5px] flex justify-between font-mono text-[10px]">
        <div className="flex flex-[1.2] flex-col items-start">
          <div
            className={cn('border-dark-800 w-full flex-[0_0_10px] border-l')}
          />
          <span className="">-100%</span>
        </div>
        <div className="flex flex-[0.8] flex-col items-start">
          <div
            className={cn(
              'w-full flex-[0_0_10px] border-l',
              Number(value) <= -50 ? 'border-brand-primary' : 'border-dark-800',
            )}
          />
          <span className="relative left-[-12px]">-50%</span>
        </div>
        <div className="flex flex-[0_0_1px] flex-col items-center">
          <div className={cn('bg-brand-primary w-[1px] flex-[0_0_10px]')} />
          <span className="">0%</span>
        </div>
        <div className="flex flex-[0.8] flex-col items-end">
          <div
            className={cn(
              'w-full flex-[0_0_10px] border-r',
              Number(value) >= 50 ? 'border-brand-primary' : 'border-dark-800',
            )}
          />
          <span className="relative right-[-12px]">50%</span>
        </div>
        <div className="flex flex-[1.2] flex-col items-end">
          <div
            className={cn('border-dark-800 w-full flex-[0_0_10px] border-r')}
          />
          <span className="">100%</span>
        </div>
      </div>
    </div>
  );
};

export default Slider;
