import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import React, { useCallback, useContext, useEffect, useRef } from 'react';
import { SearchContext } from '../context';
import { useIsMobile } from '@/hooks/use-mobile';

function DataTable<T>({
  columns,
  data,
  isSearchTable,
  isLoading,
  onRowClick,
  highlightedRowIndex,
  className,
  scrollable = true,
  handleHoverOnRow,
  highlightedSource,
}: {
  columns: Array<{
    header: () => React.ReactNode;
    skeleton: React.ReactNode;
    cell: (row: T) => React.ReactNode;
    mobile?: {
      position?: string;
      hidden?: boolean;
      render?: (row: T) => React.ReactNode;
    };
  }>;
  data: T[];
  isSearchTable?: boolean;
  isLoading: boolean;
  onRowClick?: (row: T) => void;
  highlightedRowIndex?: number;
  className?: string;
  scrollable?: boolean;
  handleHoverOnRow?: (index: number) => void;
  highlightedSource?: 'hover' | 'keyboard';
}) {
  const { onClose } = useContext(SearchContext);
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRowClick = useCallback(
    (row: T) => {
      onClose();
      onRowClick?.(row);
    },
    [onClose, onRowClick],
  );
  const handleMouseEnter = useCallback(
    (index: number) => () => {
      handleHoverOnRow?.(index);
    },
    [handleHoverOnRow],
  );
  useEffect(() => {
    if (
      typeof highlightedRowIndex === 'number' &&
      highlightedSource === 'keyboard'
    ) {
      const rows = containerRef.current?.querySelectorAll('.search-data-row');
      const row = rows?.[highlightedRowIndex] as HTMLElement;
      if (row) {
        row.scrollIntoView({
          behavior: 'smooth',
          block: 'end',
        });
      }
    }
  }, [highlightedRowIndex, highlightedSource]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative h-full',
        scrollable && 'overflow-hidden',
        className,
      )}
    >
      {isMobile ? (
        <div
          className={cn(
            'relative h-full w-full',
            scrollable && 'overflow-y-auto',
          )}
        >
          {data.map((row, index) => (
            <div
              className={cn(
                'border-white-200 flex min-h-25 w-full flex-col items-center gap-2 overflow-hidden border-b px-3 py-3',
              )}
              key={index}
              onClick={() => handleRowClick(row)}
            >
              <div className="flex w-full items-center justify-between gap-2">
                {(() => {
                  const col = columns.find(
                    (col) =>
                      !col.mobile?.hidden && col.mobile?.position === 'topLeft',
                  );
                  return col?.mobile?.render?.(row) ?? col?.cell(row);
                })()}
                {(() => {
                  const col = columns.find(
                    (col) =>
                      !col.mobile?.hidden &&
                      col.mobile?.position === 'topRight',
                  );
                  return col?.mobile?.render?.(row) ?? col?.cell(row);
                })()}
              </div>
              <div className="flex w-full items-center gap-2 overflow-hidden">
                <div className="flex items-center gap-2 overflow-auto">
                  {columns
                    .filter(
                      (col) =>
                        !col.mobile?.hidden &&
                        col.mobile?.position === 'bottomLeft',
                    )
                    .map((col) => col.mobile?.render?.(row) ?? col.cell(row))}
                  {(() => {
                    const col = columns.find(
                      (col) =>
                        !col.mobile?.hidden &&
                        col.mobile?.position === 'bottomRight',
                    );
                    return col?.mobile?.render?.(row) ?? col?.cell(row);
                  })()}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={cn(
            'relative h-full w-full',
            scrollable && 'mt-[-1px] overflow-y-auto',
          )}
        >
          <Table>
            <TableHeader
              className={cn(
                'top-0 z-20',
                !isSearchTable &&
                  'sticky bg-[#232834]/95 backdrop-blur-[200px]',
                isSearchTable && 'bg-transparent',
              )}
            >
              <TableRow className="hover:bg-transparent">
                {columns.map((col, index) => {
                  return (
                    <TableHead
                      key={index}
                      className={cn('px-4 text-slate-500', {
                        'w-[30%]': index === 0,
                        'w-[14%]': [1, 2, 3, 4, 5].includes(index),
                      })}
                    >
                      {typeof col.header === 'function'
                        ? col.header()
                        : col.header}
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length > 0 && (
                <>
                  {data.map((row, index) => (
                    <TableRow
                      key={index}
                      className={cn(
                        'hover:bg-white-200 cursor-pointer border-none',
                        {
                          'w-[30%]': index === 0,
                          'w-[14%]': [1, 2, 3, 4, 5].includes(index),
                          'bg-white-300': highlightedRowIndex === index,
                          'search-data-row': true,
                        },
                      )}
                      onClick={() => handleRowClick(row)}
                      onMouseEnter={handleMouseEnter(index)}
                    >
                      {columns.map((col, index) => (
                        <TableCell key={index} className={cn('h-15 p-0 px-4')}>
                          {col.cell(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </>
              )}
              {isLoading &&
                Array.from({ length: 3 }).map((_, index) => (
                  <TableRow key={index}>
                    {columns.map((col, index) => (
                      <TableCell key={index} className={cn('h-15 p-0 px-4')}>
                        {col.skeleton}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      )}

      {!isLoading && data.length === 0 && (
        <div className="absolute top-30 right-0 left-0 flex flex-col items-center justify-center gap-2">
          <div className="text-sm">No results found</div>
          <div className="text-xs text-slate-500">
            Try adjusting search and try again
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
