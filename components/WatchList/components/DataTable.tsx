import { cn } from '@/lib/utils';
import React from 'react';

function DataTable<T>({
  columns,
  data,
  onRowClick,
  gridClassName,
  className,
}: {
  columns: Array<{
    header: () => React.ReactNode;
    skeleton: React.ReactNode;
    cell: (row: T) => React.ReactNode;
    hidden?: boolean;
    mobile?: {
      position?: string;
      hidden?: boolean;
      render?: (row: T) => React.ReactNode;
    };
  }>;
  data: T[];
  onRowClick?: (row: T) => void;
  gridClassName?: string;
  className?: string;
}) {
  const pcColumns = columns.filter((col) => !col.hidden);

  return (
    <div className={cn('flex w-full flex-col', className)}>
      <div className={cn('grid w-full items-center', gridClassName)}>
        {pcColumns.map((col, index) => {
          return (
            <div
              key={index}
              className={cn(
                'border-white-200 flex h-9 items-center border-b px-4 text-slate-500',
                {
                  'justify-start': index === 0,
                  'justify-end': index !== 0,
                },
              )}
            >
              {typeof col.header === 'function' ? col.header() : col.header}
            </div>
          );
        })}
      </div>
      <div className="flex w-full flex-1 flex-col">
        {data.map((row, index) => (
          <div
            key={index}
            className={cn(
              'grid w-full grid-cols-[3fr_1fr_1fr]',
              'hover:bg-white-100 cursor-pointer border-none',
              gridClassName,
              {},
            )}
            onClick={() => onRowClick?.(row)}
          >
            {pcColumns.map((col, index) => (
              <div
                key={index}
                className={cn('flex h-14 items-center p-0 px-4', {
                  'justify-start': index === 0,
                  'justify-end': index !== 0,
                })}
              >
                {(row as { loading?: boolean }).loading
                  ? col.skeleton
                  : col.cell(row)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default DataTable;
