import { cn } from '@/lib/utils';
import React, { useCallback, useContext, useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { SearchContext } from '../context';
import { useIsMobile } from '@/hooks/use-mobile';

function VirtualDataTable<T>({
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
  gridTemplateColumns,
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
  gridTemplateColumns: string;
}) {
  const { onClose } = useContext(SearchContext);
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  // Virtual scrolling configuration
  const ROW_HEIGHT = isMobile ? 100 : 60;
  const HEADER_HEIGHT = 40;

  // Create virtualizer - mobile has no header, desktop has header
  const virtualizer = useVirtualizer({
    count: isMobile ? data.length : data.length + 1, // Mobile: no header, Desktop: +1 for header
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => {
      if (isMobile) {
        return ROW_HEIGHT; // Mobile: all rows are data rows
      } else {
        return index === 0 ? HEADER_HEIGHT : ROW_HEIGHT; // Desktop: index 0 is header
      }
    },
    overscan: 5,
  });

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

  // Handle keyboard navigation scrolling
  useEffect(() => {
    if (
      typeof highlightedRowIndex === 'number' &&
      highlightedSource === 'keyboard' &&
      parentRef.current
    ) {
      if (isMobile) {
        // Mobile has no header, so index is direct
        virtualizer.scrollToIndex(highlightedRowIndex, {
          align: 'center',
          behavior: 'smooth',
        });
      } else {
        // Desktop has header at index 0, so +1
        virtualizer.scrollToIndex(highlightedRowIndex + 1, {
          align: 'center',
          behavior: 'smooth',
        });
      }
    }
  }, [highlightedRowIndex, highlightedSource, virtualizer, isMobile]);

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
          ref={parentRef}
          className={cn(
            'relative h-full w-full',
            scrollable && 'overflow-y-auto',
          )}
        >
          {/* Mobile virtual scrolling */}
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const row = data[virtualItem.index];
              return (
                <div
                  key={virtualItem.key}
                  className={cn(
                    'border-white-200 flex min-h-25 w-full flex-col items-center gap-2 border-b px-3 py-3',
                    {
                      'search-data-row': true,
                    },
                  )}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                  onClick={() => handleRowClick(row)}
                  onMouseEnter={handleMouseEnter(virtualItem.index)}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    {(() => {
                      const col = columns.find(
                        (col) =>
                          !col.mobile?.hidden &&
                          col.mobile?.position === 'topLeft',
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
                  <div className="flex w-full items-center gap-2">
                    <div className="hide-scrollbar flex items-center gap-2 overflow-x-auto">
                      {columns
                        .filter(
                          (col) =>
                            !col.mobile?.hidden &&
                            col.mobile?.position === 'bottomLeft',
                        )
                        .map(
                          (col) => col.mobile?.render?.(row) ?? col.cell(row),
                        )}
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
              );
            })}
          </div>
        </div>
      ) : (
        <div
          ref={parentRef}
          className={cn(
            'relative h-full w-full',
            scrollable && 'overflow-y-auto',
          )}
        >
          {/* Desktop virtual scrolling with Grid layout (including header) */}
          <div
            className="text-sm"
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              // Index 0 is header, data starts from index 1
              if (virtualItem.index === 0) {
                // Render header
                return (
                  <div
                    key={virtualItem.key}
                    className={cn(
                      'border-white-200 grid gap-0 border-b',
                      !isSearchTable && 'bg-[#232834]/95 backdrop-blur-[200px]',
                      isSearchTable && 'bg-transparent',
                    )}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: `${virtualItem.size}px`,
                      transform: `translateY(${virtualItem.start}px)`,
                      gridTemplateColumns,
                    }}
                  >
                    {columns.map((col, index) => (
                      <div
                        key={index}
                        className={cn(
                          'flex items-center px-4 font-normal text-slate-500',
                          {
                            'justify-start': index === 0,
                            'justify-end': index > 0,
                          },
                        )}
                      >
                        {typeof col.header === 'function'
                          ? col.header()
                          : col.header}
                      </div>
                    ))}
                  </div>
                );
              }

              // Render data rows
              const row = data[virtualItem.index - 1]; // -1 because header is at index 0
              const dataIndex = virtualItem.index - 1;
              return (
                <div
                  key={virtualItem.key}
                  className={cn('grid cursor-pointer gap-0 hover:bg-white/3', {
                    'bg-white/3': highlightedRowIndex === dataIndex,
                    'search-data-row': true,
                  })}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                    gridTemplateColumns,
                  }}
                  onClick={() => handleRowClick(row)}
                  onMouseEnter={handleMouseEnter(dataIndex)}
                >
                  {columns.map((col, colIndex) => (
                    <div
                      key={colIndex}
                      className={cn('flex items-center px-4', {
                        'justify-start': colIndex === 0,
                        'justify-end': colIndex > 0,
                      })}
                    >
                      {col.cell(row)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Loading skeleton rows */}
          {isLoading &&
            Array.from({ length: 3 }).map((_, index) => (
              <div
                key={`skeleton-${index}`}
                className="grid gap-0"
                style={{
                  gridTemplateColumns: `30% repeat(${columns.length - 1}, 14%)`,
                  height: ROW_HEIGHT,
                }}
              >
                {columns.map((col, colIndex) => (
                  <div
                    key={colIndex}
                    className={cn('flex items-center px-4', {
                      'justify-start': colIndex === 0,
                      'justify-end': colIndex > 0,
                    })}
                  >
                    {col.skeleton}
                  </div>
                ))}
              </div>
            ))}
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

export default VirtualDataTable;
