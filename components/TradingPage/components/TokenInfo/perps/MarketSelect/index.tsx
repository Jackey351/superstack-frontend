import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import {
  MARKET_ID_TO_NAME,
  MarketIcon,
} from '@/components/MarketIcon/MarketIcon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDownIcon } from 'lucide-react';
import { FC } from 'react';
import MarketSelectModal from './MarketSelectModal';

const MarketSelect: FC<{
  className?: string;
}> = ({ className }) => {
  const { dex } = useParsePerpsId();
  const marketName = MARKET_ID_TO_NAME[dex] ?? dex;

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
            <MarketIcon
              chain={dex}
              className="bg-dark-600 size-4 rounded-full"
            />
          </span>
          <span className="text-sm">{marketName}</span>
          <ChevronDownIcon className="size-4 text-slate-500" />
        </Button>
      }
    />
  );
};

export default MarketSelect;
