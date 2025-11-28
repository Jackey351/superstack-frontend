import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Settings } from 'lucide-react';
import { useState } from 'react';
import { Columns } from './Columns';

export const SettingsSelector = ({
  columnStates,
  onColumnStatesChange,
}: {
  columnStates?: Record<string, boolean | undefined>;
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="secondary"
        className="flex h-8 items-center justify-center gap-2 rounded-md px-2! text-xs"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Settings className="size-4 flex-shrink-0" />
      </Button>

      {isOpen && (
        <div
          className={cn(
            'absolute top-full right-0 z-500 mt-1 min-w-[200px] rounded-lg border border-white/5 bg-white/3 p-1 shadow-lg backdrop-blur-[22px] select-none',
            'animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200',
          )}
        >
          <Columns
            columnStates={columnStates}
            onColumnStatesChange={onColumnStatesChange}
          />
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      )}
    </div>
  );
};
