import { setServerCookie } from '@/lib/serverCookies';
import { cn } from '@/lib/utils';
import { CheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useSpotTableColumns } from '@/app/markets/crypto/hooks/useSpotTableColumns';

export const Columns = ({
  columnStates,
  onColumnStatesChange,
}: {
  columnStates?: Record<string, boolean | undefined>;
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
}) => {
  const t = useTranslations();
  const { columns } = useSpotTableColumns();

  const options = useMemo(() => {
    return columns
      .filter((column) => column.label && column.id)
      .map((column) => ({
        id: column.id,
        label: column.label!,
        enabled: columnStates?.[column.id!] ?? false,
      }));
  }, [columns, columnStates]);

  const handleToggleColumn = async (columnId: string) => {
    const newColumnStates = {
      ...columnStates,
      [columnId]: !(columnStates?.[columnId] ?? false),
    };

    onColumnStatesChange?.(newColumnStates);

    await setServerCookie('spot-table-columns', { ...newColumnStates });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="px-2 pt-2 text-xs text-slate-400">{t('Columns')}</div>
      <div>
        {options.map((column) => (
          <button
            key={column.id}
            className={cn(
              'flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
              column.enabled
                ? 'hover:bg-white-200 text-slate-50'
                : 'hover:bg-white-200 text-slate-400',
            )}
            onClick={() => handleToggleColumn(column.id!)}
          >
            <span className="flex-1 text-left">{column.label}</span>
            {column.enabled && (
              <CheckIcon className="text-brand-primary size-3.5" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
