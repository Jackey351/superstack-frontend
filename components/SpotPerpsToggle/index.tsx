import { cn } from '@/lib/utils';
import { FC, useRef, useState, useLayoutEffect } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { motion } from 'framer-motion';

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
  const spotRef = useRef<HTMLButtonElement>(null);
  const perpsRef = useRef<HTMLButtonElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const isFirstRender = useRef(true);

  useLayoutEffect(() => {
    const activeRef = mode === 'spot' ? spotRef : perpsRef;
    if (activeRef.current) {
      setIndicatorStyle({
        left: activeRef.current.offsetLeft,
        width: activeRef.current.offsetWidth,
      });
    }
    isFirstRender.current = false;
  }, [mode]);

  const spotButton = (
    <button
      ref={spotRef}
      onClick={() => !disableSpot && onChange('spot')}
      disabled={disableSpot}
      className={cn(
        'relative z-10 h-8 cursor-pointer rounded-md px-3 text-sm transition-colors duration-200',
        mode === 'spot'
          ? 'text-brand-primary font-medium'
          : disableSpot
            ? 'cursor-not-allowed text-slate-500 opacity-50'
            : 'text-slate-500 hover:text-slate-300',
      )}
    >
      Spot
    </button>
  );

  return (
    <div
      className={cn(
        'relative inline-flex h-8 rounded-lg bg-white/4',
        className,
      )}
    >
      {indicatorStyle && (
        <motion.div
          className="bg-brand-primary/12 border-brand-primary/8 absolute h-8 rounded-lg border"
          initial={{ left: indicatorStyle.left, width: indicatorStyle.width }}
          animate={{
            left: indicatorStyle.left,
            width: indicatorStyle.width,
          }}
          transition={
            isFirstRender.current
              ? { duration: 0 }
              : {
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                  mass: 0.5,
                }
          }
        />
      )}
      {disableSpot && spotTooltip ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{spotButton}</TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={4}>
              <p>{spotTooltip}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        spotButton
      )}
      <button
        ref={perpsRef}
        onClick={() => onChange('perps')}
        className={cn(
          'relative z-10 h-8 cursor-pointer rounded-md px-3 text-sm transition-colors duration-200',
          mode === 'perps'
            ? 'text-brand-primary font-medium'
            : 'text-slate-500 hover:text-slate-300',
        )}
      >
        Perps
      </button>
    </div>
  );
};

export default SpotPerpsToggle;
