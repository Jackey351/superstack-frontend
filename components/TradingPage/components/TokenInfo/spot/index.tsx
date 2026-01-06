import MarketInfo from './MarketInfo';
import TokenCard from './TokenCard';
import ExtraInfo from './ExtraInfo';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

const SpotTokenInfo = () => {
  const isMobile = useIsMobile();
  return (
    <div className="border-white-200 bg-card-gradient flex shrink-0 flex-col items-start justify-start overflow-hidden rounded-xl border px-3 pt-1 md:h-14 md:flex-[0_0_56px] md:flex-row md:items-center md:justify-between md:gap-7 lg:pt-0">
      <div className="flex w-full min-w-0 flex-[0_1_auto] items-center justify-between gap-3 md:w-auto">
        <div className="min-w-0 flex-1">
          <TokenCard />
        </div>
        <div className="block flex-shrink-0 md:hidden">
          <ExtraInfo />
        </div>
      </div>
      <div
        className={cn(
          'ml-auto flex w-full flex-1 items-center gap-4 overflow-hidden',
          isMobile && 'mt-1 mb-2',
        )}
      >
        <MarketInfo />
        <div className="hidden md:block">
          <ExtraInfo />
        </div>
      </div>
    </div>
  );
};

export default SpotTokenInfo;
