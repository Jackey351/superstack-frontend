import LighterIcon from '@/components/LighterIcon';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import { useSelectedMarket } from '@/components/TradingPage/store/perps/useSelectedMarket';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDownIcon } from 'lucide-react';
import { FC } from 'react';
import MarketSelectModal from './MarketSelectModal';

const MarketSelect: FC<{
  className?: string;
}> = ({ className }) => {
  const { selectedMarket } = useSelectedMarket();

  return (
    <MarketSelectModal
      trigger={
        <Button
          variant="secondary"
          className={cn(
            'h-8 cursor-pointer gap-1 rounded-md pr-1! pl-2!',
            className,
          )}
        >
          <span className="relative mr-1 flex items-center">
            {selectedMarket === 'Lighter' ? (
              <LighterIcon className="bg-dark-600 size-4 rounded-full" />
            ) : (
              <HyperliquidIcon className="bg-dark-600 size-4 rounded-full" />
            )}
          </span>
          <span className="text-sm">{selectedMarket}</span>
          <ChevronDownIcon className="size-4 text-slate-500" />
        </Button>
      }
    />
  );
};

export default MarketSelect;
