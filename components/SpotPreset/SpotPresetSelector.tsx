import React, { FC } from 'react';
import SpotPresetDrawer from './SpotPresetDrawer';
import { SpotPresetSide } from './formSchema';
import PresetSettingIcon from '@/public/preset_setting.svg';
import { useSettings } from '@/hooks/use-settings';

const SpotPresetSelector: FC<{
  side: SpotPresetSide;
  defaultTab?: 'spot' | 'perps';
}> = ({ side, defaultTab = 'spot' }) => {
  const { spotSettings } = useSettings();
  const currentPresetName = spotSettings[spotSettings.currentPreset].name;

  return (
    <SpotPresetDrawer
      trigger={
        <div className="group flex cursor-pointer flex-row items-center gap-1 text-sm text-slate-500 transition-colors duration-200 hover:text-slate-50">
          <PresetSettingIcon className="size-4" />
          <span>{currentPresetName}</span>
        </div>
      }
      side={side}
      defaultTab={defaultTab}
    />
  );
};

export default SpotPresetSelector;
