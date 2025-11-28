'use client';

import { useMobilePerpsTable } from '@/app/perps/hooks/useMobilePerpsTable';

import { cn } from '@/lib/utils';
import { PerpsTableDataWithExtra } from '../../hooks/usePerpsTableData';

export const PerpsMobileTable = ({
  data,
  handlePerpsClick,
  columnStates,
}: {
  data: PerpsTableDataWithExtra[];
  handlePerpsClick: (row: PerpsTableDataWithExtra) => void;
  columnStates?: Record<string, boolean | undefined>;
}) => {
  const { columns } = useMobilePerpsTable({ columnStates });

  return (
    <div className="relative h-full w-full overflow-y-auto pb-10">
      {data.map((row) => (
        <div
          className={cn(
            'border-white-200 flex min-h-25 w-full flex-col items-center gap-2 overflow-hidden border-b px-4 py-3',
          )}
          key={row.perpId}
          onClick={() => handlePerpsClick(row)}
        >
          <div className="flex w-full items-center justify-between gap-2">
            {(() => {
              const col = columns.find((col) => col?.position === 'topLeft');
              return col?.render?.(row);
            })()}
            {(() => {
              const col = columns.find((col) => col?.position === 'topRight');
              return col?.render?.(row);
            })()}
          </div>
          <div className="flex w-full items-center justify-between gap-2 overflow-hidden">
            <div className="hide-scrollbar flex flex-[1_1_auto] items-center justify-start gap-2 overflow-auto">
              {columns
                .filter((col) => col?.position === 'bottomLeft')
                .map((col) => col?.render?.(row))}
            </div>
            <div className="hide-scrollbar">
              {(() => {
                const col = columns.find(
                  (col) => col?.position === 'bottomRight',
                );
                return col?.render?.(row);
              })()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
