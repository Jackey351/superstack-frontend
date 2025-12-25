import { cn } from '@/lib/utils';
import { FC } from 'react';

interface SpotPerpsToggleProps {
  mode: 'spot' | 'perps';
  onChange: (mode: 'spot' | 'perps') => void;
  className?: string;
}

const SpotPerpsToggle: FC<SpotPerpsToggleProps> = ({
  mode,
  onChange,
  className,
}) => {
  return (
    <div className={cn('inline-flex gap-1', className)}>
      <button
        onClick={() => onChange('spot')}
        className={cn(
          'cursor-pointer rounded-md border border-transparent px-4 py-1 text-sm font-medium transition-all duration-200',
          mode === 'spot'
            ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
            : 'text-slate-500 hover:text-slate-300',
        )}
      >
        Spot
      </button>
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

