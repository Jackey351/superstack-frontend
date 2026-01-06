import React, { FC, useEffect, useState } from 'react';
// import BribeIcon from '@/public/bribe.svg';
import PriorityIcon from '@/public/local_gas_station.svg';
import SlippageIcon from '@/public/slippage.svg';
// import MEVReductionIcon from '@/public/smart_toy.svg';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/use-settings';
import { SpotPresetSide } from './formSchema';
import PresetSettingIcon from '@/public/preset_setting.svg';

const SpotPreset: FC<{
  isPerps: boolean;
  className?: string;
  side?: SpotPresetSide;
}> = ({ isPerps, className, side = SpotPresetSide.BUY }) => {
  const { spotSettings } = useSettings();
  const [isMounted, setIsMounted] = useState(false);
  const currentPreset = spotSettings[spotSettings.currentPreset].fields[side];

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <div
      className={cn(
        'mt-2 flex h-9! w-full flex-row items-center gap-3 px-3 text-xs text-slate-400',
        className,
      )}
    >
      <div className="flex flex-row items-center justify-center gap-1 font-mono text-slate-50">
        <SlippageIcon className="size-4" />
        <span>
          {currentPreset[isPerps ? 'perpsSlippage' : 'spotSlippage']}%
        </span>
      </div>
      <div className="flex flex-row items-center justify-center gap-1 font-mono text-[#F2C100]">
        <PriorityIcon className="size-3.5" />
        <span>{currentPreset.priority}</span>
      </div>
      {/* <div className="flex flex-row justify-center items-center gap-1 text-[#F2C100]">
        <BribeIcon />
        <span>{currentPreset.bribe}</span>
      </div> */}
      {/* <div className="flex flex-row justify-center items-center gap-1 text-[13px]">
        <MEVReductionIcon />
        <span>{currentPreset.mevReduction ? 'On' : 'Off'}</span>
      </div> */}

      <button className="ml-auto flex cursor-pointer items-center justify-center gap-1 rounded-md transition-colors duration-200">
        <PresetSettingIcon className="text-brand-primary size-3" />
      </button>
    </div>
  );
};

export default SpotPreset;
