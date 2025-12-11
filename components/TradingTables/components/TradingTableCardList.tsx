'use client';

import { FC, ReactNode, useContext, useRef } from 'react';
import { TradingTableCard } from './TradingTableCard';
import { TradingTablesColumn } from '../context/types';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { useTranslations } from 'next-intl';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';
import { PerpsTradingTablesContext } from '../context/PerpsTradingTablesContext';
import { PerpsTradingTablesSource } from '../context/types';

interface TradingTableCardListProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  columns: TradingTablesColumn[];
  loading: boolean;
  error: string | Error | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowClick?: (row: any, event: React.MouseEvent, rowIndex: number) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getActionButtons?: (row: any) => ReactNode;
  hideHeader?: boolean;
  selectedRowIds?: string[];
  setSelectedRowIds?: (ids: string[]) => void;
}

export const TradingTableCardList: FC<TradingTableCardListProps> = ({
  data,
  columns,
  loading,
  error,
  onRowClick,
  getActionButtons,
  hideHeader,
  selectedRowIds = [],
  setSelectedRowIds,
}) => {
  const t = useTranslations();
  const containerRef = useRef<HTMLDivElement>(null);
  const { source } = useContext(PerpsTradingTablesContext);

  const virtualizer = useVirtualizer({
    count: loading ? 5 : data.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => 200, // Estimated card height
    overscan: 2,
    measureElement:
      typeof window !== 'undefined'
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
  });

  if (!loading && data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center py-12">
        {error ? (
          <span className="text-sm text-slate-400">
            {t('Error loading data')}
          </span>
        ) : (
          <span className="text-sm text-slate-500">{t('No results')}</span>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex h-full w-full flex-col overflow-y-auto p-3',
        source === PerpsTradingTablesSource.VaultDetail && 'max-h-[600px]',
      )}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const index = virtualItem.index;
          const row = loading ? {} : data[index];

          return (
            <div
              key={virtualItem.key}
              data-index={index}
              ref={virtualizer.measureElement}
              className={cn('absolute top-0 left-0 w-full')}
              style={{
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              {loading ? (
                <div className="bg-white-100 border-white-100 mb-3 flex flex-col gap-3 rounded-lg border px-3 py-4">
                  <div className={'grid grid-cols-3 gap-x-4 gap-y-3'}>
                    {Array.from({ length: 6 }).map((_, colIndex) => (
                      <div key={colIndex} className="flex flex-col gap-1">
                        <DefaultSkeleton className="h-4 w-16" />
                        <DefaultSkeleton className="h-5 w-20" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mb-3">
                  <TradingTableCard
                    hideHeader={hideHeader}
                    columns={columns}
                    row={row}
                    actionButtons={getActionButtons?.(row)}
                    onClick={
                      onRowClick
                        ? (e: React.MouseEvent) => onRowClick(row, e, index)
                        : undefined
                    }
                    isSelected={selectedRowIds.includes(row.id)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
