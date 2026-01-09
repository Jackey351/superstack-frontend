import { usePerpsTableColumns } from '@/app/perps/hooks/usePerpsTableColumns';
import { perpsFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { Button } from '@/components/ui/button';
import { setServerCookie } from '@/lib/serverCookies';
import { cn } from '@/lib/utils';
import { useAtomValue } from 'jotai';
import { CheckIcon, Settings } from 'lucide-react';
import { useMemo, useState } from 'react';

interface ColumnOption {
  id: string;
  label: string;
  enabled: boolean;
}

export const TableColumnSelector = ({
  columnStates,
  onColumnStatesChange,
  filterAtom = perpsFilterAtom,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
  filterAtom?: typeof perpsFilterAtom;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { columns } = usePerpsTableColumns();
  const filter = useAtomValue(filterAtom);
  const selectedChain = filter.chains?.[0];

  const options = useMemo(() => {
    return columns
      .filter(
        (column) =>
          column.label &&
          (selectedChain === 'lighter' ? column.available === 'all' : true),
      )
      .map((column) => ({
        id: column.id,
        label: column.label!,
        enabled: columnStates?.[column.id] ?? false,
      }));
  }, [columns, selectedChain, columnStates]);

  const handleToggleColumn = async (columnId: string) => {
    const newColumnStates = {
      ...columnStates,
      [columnId]: !(columnStates?.[columnId] ?? false),
    };

    onColumnStatesChange?.(newColumnStates);

    await setServerCookie(
      filterAtom === perpsFilterAtom
        ? 'perps-table-columns'
        : 'stocks-table-columns',
      { ...newColumnStates },
    );
  };

  return (
    <div className="relative">
      <Button
        variant="secondary"
        className="flex h-8 items-center justify-center gap-2 rounded-lg px-2! text-xs"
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
          <div className="flex flex-col gap-1">
            <div>
              {options.map((column: ColumnOption) => (
                <button
                  key={column.id}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors',
                    column.enabled
                      ? 'hover:bg-white-200 text-slate-50'
                      : 'hover:bg-white-200 text-slate-400',
                  )}
                  onClick={() => handleToggleColumn(column.id)}
                >
                  <span className="flex-1 text-left">{column.label}</span>
                  {column.enabled && (
                    <CheckIcon className="text-brand-primary size-3.5" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      )}
    </div>
  );
};
