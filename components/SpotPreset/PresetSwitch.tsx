import React, { FC, useCallback } from 'react';
import {
  // SpotPresetEnum,
  spotPresetFormSchema,
  SpotPresetSide,
} from './formSchema';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '../ui/button';
// import { cn } from '@/lib/utils';
// import { FormItem } from '../ui/form';
// import { FormField } from '../ui/form';
// import { FormControl } from '../ui/form';
// import { Check, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

const PresetsSwitch: FC<{
  side: SpotPresetSide;
  form: UseFormReturn<z.infer<typeof spotPresetFormSchema>>;
  onSideChange: (newSide: SpotPresetSide) => void;
  currentTab: 'spot' | 'perps';
  setCurrentTab: (tab: 'spot' | 'perps') => void;
}> = ({ side, onSideChange, currentTab, setCurrentTab }) => {
  const t = useTranslations();
  // const fullPresets = form.watch();
  // const currentPreset = form.watch(`currentPreset`);
  // const [presetNameEditing, setPresetNameEditing] = useState(false);
  // const [editingIndex, setEditingIndex] = useState(0);
  const isPerps = currentTab === 'perps';

  // const handlePresetChange = useCallback(
  //   (preset: SpotPresetEnum) => (e: React.MouseEvent) => {
  //     e.preventDefault();
  //     e.stopPropagation();
  //     form.setValue(`currentPreset`, preset);
  //   },
  //   [form],
  // );

  const handleSideChange = useCallback(
    (newSide: SpotPresetSide) => (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onSideChange?.(newSide);
    },
    [onSideChange],
  );

  // const handleTabKeyPress = useCallback(
  //   (e: React.KeyboardEvent<HTMLInputElement>) => {
  //     if (e.key === 'Enter') {
  //       e.preventDefault();
  //       setPresetNameEditing(false);
  //     } else if (e.key === 'Tab') {
  //       e.preventDefault();
  //       const presetValues = Object.values(SpotPresetEnum);
  //       const nextIndex = (editingIndex + 1) % presetValues.length;
  //       setEditingIndex(nextIndex);
  //       const nextInput = document.querySelector(
  //         `input[name="${presetValues[nextIndex]}.name"]`,
  //       ) as HTMLInputElement;
  //       if (nextInput) {
  //         nextInput.focus();
  //         nextInput.select();
  //       }
  //     }
  //   },
  //   [editingIndex],
  // );

  // const getCurrentPresetIndex = useCallback(() => {
  //   return Object.values(SpotPresetEnum).findIndex(
  //     (preset) => preset === currentPreset,
  //   );
  // }, [currentPreset]);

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
    <div className="flex w-full flex-col gap-4 px-3">
      {/* <div className="flex w-full items-center gap-3">
        <div className="flex w-full flex-1 items-center gap-1.5">
          {Object.values(SpotPresetEnum).map((i, index) => {
            if (presetNameEditing) {
              return (
                <FormField
                  key={i}
                  control={form.control}
                  name={`${i}.name`}
                  render={({ field }) => (
                    <FormItem className="">
                      <FormControl>
                        <input
                          {...field}
                          key={`${i}.${side}`}
                          className="border-white-200 h-8 w-full rounded-md border bg-black/40 text-center text-sm text-slate-50 focus:outline-none"
                          onKeyDown={handleTabKeyPress}
                          autoFocus={index === editingIndex}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              );
            }
            return (
              <Button
                key={i}
                variant="secondary"
                className={cn(
                  'relative h-8 flex-1 rounded-md',
                  currentPreset !== i &&
                    'hover:bg-white-200 border-transparent bg-transparent text-slate-500 transition-colors duration-200 ease-out hover:border-transparent',
                  currentPreset === i &&
                    'border-transparent bg-transparent transition-none hover:border-transparent hover:bg-transparent',
                )}
                onClick={handlePresetChange(i)}
              >
                {currentPreset === i && (
                  <motion.div
                    layoutId="preset-switch-background"
                    className="bg-white-300 border-white-100 absolute inset-[-1px] rounded-md border"
                    initial={false}
                    style={{
                      originY: '0px',
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 30,
                      mass: 0.5,
                    }}
                  />
                )}
                <span className="relative z-10">{fullPresets[i].name}</span>
              </Button>
            );
          })}
        </div>
        {presetNameEditing ? (
          <Check
            className="text-brand-primary mr-2 size-4 flex-[0_0_16px] cursor-pointer transition-colors duration-200 hover:brightness-120"
            onClick={() => setPresetNameEditing(false)}
          />
        ) : (
          <Pencil
            className="mr-2 size-3.5 flex-[0_0_16px] cursor-pointer text-slate-500 hover:text-slate-50"
            onClick={() => {
              const currentIndex = getCurrentPresetIndex();
              setPresetNameEditing(true);
              setEditingIndex(currentIndex);
            }}
          />
        )}
      </div> */}
      <div className="border-white-200 relative -mt-1 flex w-full items-center gap-2 border-b text-sm">
        {[
          { label: t('spot_crypto'), value: 'spot' },
          { label: t('Perps'), value: 'perps' },
        ].map((item) => (
          <button
            key={item.value}
            className={`relative h-9 flex-1 cursor-pointer transition-colors duration-200 ${
              currentTab === item.value ? 'text-slate-50' : 'text-slate-400'
            }`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setCurrentTab(item.value as 'spot' | 'perps');
            }}
          >
            {item.label}
            {currentTab === item.value && (
              <motion.div
                className="absolute right-0 bottom-0 left-0 h-0.5 bg-slate-50"
                layoutId="activeSpotPresetTabLine"
                initial={false}
                style={{
                  originY: '0px',
                }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                  mass: 0.5,
                }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Button
          className={`relative h-9 flex-1 rounded-md bg-transparent hover:bg-transparent ${side !== SpotPresetSide.BUY ? 'text-slate-500 hover:text-slate-500' : ''}`}
          variant={side === SpotPresetSide.BUY ? 'buy' : 'ghost'}
          onClick={handleSideChange(SpotPresetSide.BUY)}
        >
          {side === SpotPresetSide.BUY && (
            <motion.div
              layoutId="side-switch-background"
              className="absolute inset-0 rounded-md bg-green-100/15"
              initial={false}
              style={{
                originY: '0px',
              }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
                mass: 0.5,
              }}
            />
          )}
          <span className="relative z-10">
            {isPerps ? t('Long') : t('Buy')}
          </span>
        </Button>
        <Button
          className={`relative h-9 flex-1 rounded-md bg-transparent hover:bg-transparent ${side !== SpotPresetSide.SELL ? 'text-slate-500 hover:text-slate-500' : ''}`}
          variant={side === SpotPresetSide.SELL ? 'sell' : 'ghost'}
          onClick={handleSideChange(SpotPresetSide.SELL)}
        >
          {side === SpotPresetSide.SELL && (
            <motion.div
              layoutId="side-switch-background"
              className="absolute inset-0 rounded-md bg-red-100/15"
              initial={false}
              style={{
                originY: '0px',
              }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
                mass: 0.5,
              }}
            />
          )}
          <span className="relative z-10">
            {isPerps ? t('Short') : t('Sell')}
          </span>
        </Button>
      </div>
    </div>
  );
};

export default PresetsSwitch;
