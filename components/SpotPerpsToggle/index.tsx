import { cn } from '@/lib/utils';
import { FC } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface SpotPerpsToggleProps {
  mode: 'spot' | 'perps';
  onChange: (mode: 'spot' | 'perps') => void;
  className?: string;
  disableSpot?: boolean;
  spotTooltip?: string;
}

const SpotPerpsToggle: FC<SpotPerpsToggleProps> = ({
  mode,
  onChange,
  className,
  disableSpot = false,
  spotTooltip,
}) => {
  const spotButton = (
    <button
      onClick={() => !disableSpot && onChange('spot')}
      disabled={disableSpot}
      className={cn(
        'rounded-md border border-transparent px-4 py-1 text-sm font-medium transition-all duration-200',
        mode === 'spot'
          ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
          : disableSpot
            ? 'cursor-not-allowed text-slate-500 opacity-50'
            : 'cursor-pointer text-slate-500 hover:text-slate-300',
      )}
    >
      Spot
    </button>
  );

  return (
    <div className={cn('inline-flex gap-1', className)}>
      {disableSpot && spotTooltip ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{spotButton}</TooltipTrigger>
            <TooltipContent>
              <p>{spotTooltip}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        spotButton
      )}
      <button
        onClick={() => onChange('perps')}
        className={cn(
          'cursor-pointer rounded-md border border-transparent px-4 py-1 text-sm font-medium transition-all duration-200',
          mode === 'perps'
            ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
            : 'text-slate-500 hover:text-slate-300',
        )}
      >
        Perps
      </button>
    </div>
  );
};

export default SpotPerpsToggle;
