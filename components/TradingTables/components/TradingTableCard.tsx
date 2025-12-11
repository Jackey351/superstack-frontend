'use client';

import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { TradingTablesColumn } from '../context/types';
import { extractHeaderText } from '../hooks/useExportCsv';

interface TradingTableCardProps {
  columns: TradingTablesColumn[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  row: any;
  actionButtons?: ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  hideHeader?: boolean;
  isSelected?: boolean;
}

export const TradingTableCard: FC<TradingTableCardProps> = ({
  columns,
  row,
  hideHeader,
  actionButtons,
  onClick,
  className,
  isSelected = false,
}) => {
  // Filter out the action column if it exists
  const dataColumns = columns.filter((_col, index) => {
    // The last column is typically the action column if actionButtons are provided
    if (actionButtons && index === columns.length - 1) {
      return false;
    }
    return true;
  });

  return (
    <div
      className={cn(
        'bg-white-100 border-white-100 flex flex-col gap-3 rounded-lg border px-3 py-4',
        onClick && 'cursor-pointer',
        isSelected && 'bg-[#25272E] border-[#25272E]',
        className,
      )}
      onClick={(e) => onClick?.(e)}
    >
      {/* Data in 3-column grid */}
      <div
        className={cn('grid gap-x-4 gap-y-3', hideHeader ? '' : 'grid-cols-3')}
      >
        {dataColumns.map((col, index) => {
          const header =
            typeof col.header === 'function' ? col.header() : col.header;
          const cellContent = col.cell(row);
          const headerText =
            typeof col.getRawHeader === 'function'
              ? col.getRawHeader()
              : extractHeaderText(header);

          return (
            <div key={index} className="flex flex-col gap-1">
              {/* Label */}
              {!hideHeader && (
                <div className="text-xs text-slate-400">{headerText}</div>
              )}
              {/* Value */}
              <div className="text-sm break-words">{cellContent}</div>
            </div>
          );
        })}
      </div>

      {/* Action buttons section */}
      {actionButtons && (
        <div className="flex items-center gap-2">{actionButtons}</div>
      )}
    </div>
  );
};
