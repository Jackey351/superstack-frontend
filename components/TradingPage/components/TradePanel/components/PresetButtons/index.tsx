import { FC, useCallback } from 'react';
import { SpotPresetEnum } from '@/components/SpotPreset/formSchema';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/use-settings';

const PresetButtons: FC<{
  className?: string;
}> = ({ className }) => {
  const { spotSettings, updateSpotSettings } = useSettings();

  const handlePresetChange = useCallback(
    (preset: SpotPresetEnum) => {
      updateSpotSettings({ ...spotSettings, currentPreset: preset });
    },
    [spotSettings, updateSpotSettings],
  );

  return (
    <div
      className={cn(
        'border-white-200 flex h-12 w-full items-center gap-2 border-t px-3 md:mt-2',
        className,
      )}
    >
      <div className="flex w-full flex-1 items-center gap-1.5">
        {Object.values(SpotPresetEnum).map((i) => (
          <Button
            key={i}
            variant="secondary"
            className={cn(
              'relative h-8 flex-1 rounded-md',
              spotSettings.currentPreset !== i &&
                'hover:bg-white-200 border-transparent bg-transparent text-slate-500 hover:border-transparent',
              spotSettings.currentPreset === i &&
                'border-transparent bg-transparent hover:border-transparent hover:bg-transparent',
            )}
            onClick={() => handlePresetChange(i)}
          >
            {spotSettings.currentPreset === i && (
              <div className="bg-white-300 border-white-100 absolute inset-[-1px] rounded-md border" />
            )}
            <span className="relative z-10">{spotSettings[i].name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default PresetButtons;
