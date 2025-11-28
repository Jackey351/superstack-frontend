import React, { FC, useCallback } from 'react';
import PresetSettingIcon from '@/public/preset_setting.svg';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import SlippageIcon from '@/public/slippage.svg';
import PriorityIcon from '@/public/local_gas_station.svg';
// import MEVReductionIcon from '@/public/smart_toy.svg';
import SpotPresetDrawer from './SpotPresetDrawer';
import { SpotPresetEnum, SpotPresetSide } from './formSchema';
import { useSettings } from '@/hooks/use-settings';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

const SpotPresetQuickSelector: FC<{
  showSelectArrow?: boolean;
  className?: string;
  defaultTab?: 'spot' | 'perps';
}> = ({ showSelectArrow = true, className, defaultTab = 'spot' }) => {
  const t = useTranslations();
  const { spotSettings, updateSpotSettings } = useSettings();
  const currentPresetName = spotSettings[spotSettings.currentPreset].name;
  const handlePresetChange = useCallback(
    (presetKey: string) => {
      const newPreset = {
        ...spotSettings,
        currentPreset: presetKey as SpotPresetEnum,
      };
      updateSpotSettings(newPreset);
    },
    [spotSettings, updateSpotSettings],
  );

  return (
    <Select
      onValueChange={handlePresetChange}
      value={spotSettings.currentPreset}
    >
      <SelectTrigger
        className={cn(
          'relative flex h-auto cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm text-slate-500',
          'hover:bg-transparent focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0',
          'data-[state=open]:text-slate-50',
          className,
        )}
      >
        <div
          className={cn(
            'flex items-center gap-1',
            !showSelectArrow && '[&+svg]:hidden',
          )}
        >
          <PresetSettingIcon className="size-3.5 cursor-pointer transition-colors duration-200 group-hover:text-slate-50 group-data-[state=open]:text-slate-50" />
          <SelectValue placeholder={currentPresetName}>
            {currentPresetName}
          </SelectValue>
        </div>
      </SelectTrigger>
      <SelectContent
        className="bg-dark-900 border-dark-800 border"
        position="popper"
        align="center"
        side="top"
      >
        <div className="flex w-full flex-row items-center justify-between gap-2 px-2 py-2">
          <span className="text-sm">{t('Presets')}</span>
          <SpotPresetDrawer
            trigger={
              <div
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <PresetSettingIcon className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
              </div>
            }
            side={SpotPresetSide.BUY}
            defaultTab={defaultTab}
          />
        </div>
        {Object.values(SpotPresetEnum).map((presetKey) => {
          const preset = spotSettings[presetKey];

          return (
            <SelectItem
              key={presetKey}
              value={presetKey}
              className="cursor-pointer"
            >
              <div className="flex flex-col gap-1">
                <span className="text-sm">{preset.name}</span>
                <div className="flex flex-row items-center gap-3 text-xs text-slate-400">
                  <div className="flex flex-row items-center justify-center gap-1 font-mono text-slate-300">
                    <SlippageIcon className="size-3" />
                    <span>
                      <span className="text-[#7CD4A9]">
                        {
                          preset.fields.Buy[
                            defaultTab === 'perps'
                              ? 'perpsSlippage'
                              : 'spotSlippage'
                          ]
                        }
                        %
                      </span>
                      /
                      <span className="text-[#D38686]">
                        {
                          preset.fields.Sell[
                            defaultTab === 'perps'
                              ? 'perpsSlippage'
                              : 'spotSlippage'
                          ]
                        }
                        %
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-row items-center justify-center gap-1 font-mono">
                    <PriorityIcon className="size-3.5 text-[#FFBF00]" />
                    <span>
                      <span className="text-[#7CD4A9]">
                        {preset.fields.Buy.priority}
                      </span>
                      /
                      <span className="text-[#D38686]">
                        {preset.fields.Sell.priority}
                      </span>
                    </span>
                  </div>
                  {/* <div className="flex flex-row justify-center items-center gap-1 text-[13px]">
                  <MEVReductionIcon className="size-3" />
                  <span>{preset.mevReduction ? 'On' : 'Off'}</span>
                </div> */}
                </div>
              </div>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};

export default SpotPresetQuickSelector;
