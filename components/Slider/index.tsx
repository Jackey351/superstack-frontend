import { FormControl, FormField, FormItem } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import React, { useEffect, useRef } from 'react';
import { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import { Slider as SliderBase } from '@/components/ui/slider';

function Slider<T extends FieldValues>({
  form,
  name,
  min,
  max,
  step,
  tracks,
  renderTrack,
  onValueChange,
  onValueCommit,
  onThumbPointUp,
  className,
}: {
  form: UseFormReturn<T>;
  name: FieldPath<T>;
  min: number;
  max: number;
  step: number;
  tracks: number[];
  onValueChange: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  onThumbPointUp?: () => void;
  renderTrack: (track: number) => React.ReactNode;
  className?: string;
}) {
  const sliderRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sliderRef.current) {
      const thumb = sliderRef.current.querySelector(
        '[data-slot="slider-thumb"]',
      );
      if (thumb) {
        const listener = () => {
          onThumbPointUp?.();
        };
        thumb.addEventListener('pointerup', listener);
        return () => {
          thumb.removeEventListener('pointerup', listener);
        };
      }
    }
  });

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-1 flex-col items-center',
        className,
      )}
    >
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => {
          return (
            <FormItem className="h-full w-full">
              <FormControl>
                <SliderBase
                  {...field}
                  ref={sliderRef}
                  value={[Number(field.value)]}
                  onValueChange={onValueChange}
                  onValueCommit={onValueCommit}
                  onChange={(e) => {
                    e.preventDefault();
                  }}
                  min={min}
                  max={max}
                  step={step}
                  className={cn(
                    'bg-white-200! z-10 h-3! rounded-full',
                    '[&_[data-slot="slider-track"]]:h-3! [&_[data-slot="slider-track"]]:bg-white/2!',
                    '[&_[data-slot="slider-range"]]:bg-brand-primary/50! [&_[data-slot="slider-range"]]:h-3!',
                    '[&_[data-slot="slider-thumb"]]:bg-brand-primary! [&_[data-slot="slider-thumb"]]:size-4! [&_[data-slot="slider-thumb"]]:cursor-pointer! [&_[data-slot="slider-thumb"]]:rounded-full! [&_[data-slot="slider-thumb"]]:border-none!',
                  )}
                />
              </FormControl>
            </FormItem>
          );
        }}
      />
      <div className="absolute flex w-full justify-between font-mono text-[10px]">
        {tracks.map((track, index) => {
          const isCurrentValueGreaterOrEqual =
            Number(form.watch(name)) >= track;

          return (
            <div
              className={cn(
                'relative flex flex-col items-center justify-between gap-2',
                {
                  'flex-[0_0_1px]': index === 0 || index === tracks.length - 1,
                },
              )}
              key={index}
            >
              <div
                className={cn('absolute z-11 h-3 w-[1px] flex-[0_0_8px]', {
                  'bg-transparent':
                    isCurrentValueGreaterOrEqual || index === tracks.length - 1,
                  'bg-white/5':
                    !isCurrentValueGreaterOrEqual &&
                    index !== tracks.length - 1,
                })}
              />
              <span
                className={cn('absolute top-[16px] text-slate-500', {
                  'left-[0px]': index === 0,
                  'right-[0px]': index === tracks.length - 1,
                })}
              >
                {renderTrack(track)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Slider;
