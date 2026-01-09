'use client';

import { useSpotTableColumns } from '@/app/markets/crypto/hooks/useSpotTableColumns';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp } from 'lucide-react';

export const SingleSortHeader = ({
  header,
  sortKey,
  currentSortKey,
  handleSort,
  className,
  multiSort,
}: {
  header: ReturnType<typeof useSpotTableColumns>['columns'][number]['header'];
  sortKey: string | undefined;
  currentSortKey:
    | {
        key: string;
        direction: 'asc' | 'desc' | 'changeRateDesc' | 'changeRateAsc';
      }
    | undefined;
  multiSort?: boolean;
  handleSort: (sortKey: string, multiSort?: boolean) => () => void;
  className?: string;
}) => {
  if (!sortKey) {
    return null;
  }

  const isSorting = currentSortKey && sortKey === currentSortKey.key;

  return (
    <div
      className={cn(
        'group flex cursor-pointer items-center transition-colors duration-200',
        className,
        isSorting ? 'text-slate-50' : 'hover:text-slate-50',
      )}
      onClick={handleSort(sortKey, multiSort)}
    >
      {isSorting && (
        <span className="inline-flex">
          {['changeRateAsc', 'asc'].includes(currentSortKey?.direction) ? (
            <ArrowUp className="size-4" />
          ) : ['changeRateDesc', 'desc'].includes(currentSortKey?.direction) ? (
            <ArrowDown className="size-4" />
          ) : undefined}
        </span>
      )}
      {isSorting && (
        <span className="mx-0.5 inline-flex">
          {['changeRateAsc', 'changeRateDesc'].includes(
            currentSortKey?.direction,
          )
            ? '%'
            : ''}
        </span>
      )}

      <span className="inline-flex whitespace-nowrap">
        {typeof header === 'function' ? header() : header}
      </span>
    </div>
  );
};
