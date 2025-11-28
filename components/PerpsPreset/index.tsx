import React, { FC, useEffect, useState } from 'react';
import PresetSettingIcon from '@/public/preset_setting.svg';
import PerpsPresetDrawer from './PerpsPresetDrawer';
import { cn } from '@/lib/utils';

const PerpsPreset: FC<{
  className?: string;
  showTrigger?: boolean;
}> = ({ className, showTrigger = true }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <div
      className={cn(
        'bg-dark-800 hover:bg-dark-700 flex size-7 flex-row items-center justify-center gap-3 rounded-md text-xs text-slate-50',
        className,
      )}
    >
      {showTrigger && (
        <div className="flex items-center">
          <PerpsPresetDrawer
            trigger={
              <button className="flex cursor-pointer items-center justify-center gap-1 text-[13px] transition-colors duration-200">
                <PresetSettingIcon className="size-3 text-slate-50" />
              </button>
            }
          />
        </div>
      )}
    </div>
  );
};

export default PerpsPreset;
