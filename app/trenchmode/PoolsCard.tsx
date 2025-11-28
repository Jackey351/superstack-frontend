import React, { FC } from 'react';
import PauseIcon from '@/public/pause.svg';
import TokenCard from './TokenCard';
import FilterPanel from './FilterPanel';
import { cn } from '@/lib/utils';
import { TrenchModeTab } from './FilterPanel/formSchema';
import Skeleton from './TokenCard/Skeleton';
import { useTrenchData } from './store';
import SettingsDrawer from './SettingsDrawer';
import { useIsMobile } from '@/hooks/use-mobile';

const PoolsCard: FC<{
  label: TrenchModeTab;
  className?: string;
}> = ({ label, className }) => {
  const {
    trenchData,
    trenchLoading,
    handleMouseEnter,
    handleMouseLeave,
    isPaused,
  } = useTrenchData(label);
  const isMobile = useIsMobile();
  return (
    <div
      className={cn(
        'md:bg-dark-950 border-dark-900 flex flex-1 flex-col overflow-hidden border md:rounded-lg',
        className,
      )}
    >
      <div className="flex flex-[0_0_48px] items-center justify-between border-b px-4">
        <span className="text-base">{label}</span>
        <div className="flex items-center space-x-4">
          <span
            className={`text-brand-yellow flex items-center gap-1 transition-opacity duration-200 ${
              isPaused ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <PauseIcon className="size-4" />
            <span className="text-sm">Paused</span>
          </span>
          <FilterPanel type={label as TrenchModeTab} />
          {isMobile && (
            <div className="-ml-1">
              <SettingsDrawer />
            </div>
          )}
        </div>
      </div>

      {trenchData.length > 0 ? (
        <div
          className="flex-1 overflow-y-auto"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {trenchData.map((data) => (
            <TokenCard
              key={data.tokenMint}
              data={data}
              isMigrated={label === TrenchModeTab.Migrated}
            />
          ))}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="relative h-50">
            {trenchLoading &&
              Array.from({ length: 15 }).map((_, index) => (
                <Skeleton key={index} />
              ))}

            {!trenchLoading && (
              <>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#000]" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="text-sm">No results found</div>
                  <div className="text-xs text-slate-500">
                    Try adjusting filters and try again
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PoolsCard;
