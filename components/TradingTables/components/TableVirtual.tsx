'use client';

import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { cn, getPath } from '@/lib/utils';
import { useVirtualizer, VirtualItem } from '@tanstack/react-virtual';
import { useTranslations } from 'next-intl';
import { FC, useCallback, useMemo, useRef, useState } from 'react';
import { useMounted } from '@/hooks/use-mounted';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { usePerpsTableColumns } from '@/app/perps/hooks/usePerpsTableColumns';
import { TableHead, TableHeader, TableRow } from '@/components/ui/table';

const SingleSortHeader = ({
  header,
  sortKey,
  currentSortKey,
  handleSort,
  className,
  multiSort,
  headerClassName,
}: {
  header: ReturnType<typeof usePerpsTableColumns>['columns'][number]['header'];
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
  headerClassName?: string;
}) => {
  const isMounted = useMounted();

  if (!sortKey || !isMounted) {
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
      <div className={cn('inline-flex whitespace-nowrap', headerClassName)}>
        {typeof header === 'function' ? header() : header}
        {isSorting && (
          <span className="inline-flex">
            {['changeRateAsc', 'asc'].includes(currentSortKey?.direction) ? (
              <ArrowUp className="size-4" />
            ) : ['changeRateDesc', 'desc'].includes(
                currentSortKey?.direction,
              ) ? (
              <ArrowDown className="size-4" />
            ) : undefined}
          </span>
        )}
      </div>
    </div>
  );
};

interface TradingTableProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  loading: boolean;
  error: string | Error | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: any[];
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowClick?: (row: any) => void;
  tableHeaderClassName?: string;
  rowHeightClassName?: string;
  isPortfolioPage?: boolean;
  isViewAllModal?: boolean;
  activeTab?: string;
  selectedRowIds?: string[];
  setSelectedRowIds?: (ids: string[]) => void;
}

export const TableVirtual: FC<TradingTableProps> = ({
  data,
  loading,
  error,
  columns,
  onMouseEnter,
  onMouseLeave,
  onRowClick,
  tableHeaderClassName,
  rowHeightClassName = 'h-11',
  isPortfolioPage = false,
  isViewAllModal = false,
}) => {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [sortKey, setSortKey] = useState<{
    key: string;
    direction: 'asc' | 'desc' | 'changeRateDesc' | 'changeRateAsc';
  }>();

  const sortedData = useMemo(() => {
    if (!sortKey) {
      return data;
    }

    const sortFn = columns.find((col) => col.sortKey === sortKey.key)?.sortFn;

    return data.toSorted((a, b) => {
      if (sortFn) {
        return sortFn(sortKey.key, sortKey.direction, a, b);
      }

      return sortKey.direction === 'asc'
        ? Number(getPath(a, sortKey.key)) - Number(getPath(b, sortKey.key))
        : Number(getPath(b, sortKey.key)) - Number(getPath(a, sortKey.key));
    });
  }, [sortKey, columns, data]);

  const handleSort = useCallback(
    (sortKey?: string, multiSort?: boolean) => () => {
      if (!sortKey) {
        return;
      }
      setSortKey((prev) => {
        if (prev?.key === sortKey) {
          if (!multiSort) {
            if (prev.direction === 'desc')
              return { key: sortKey, direction: 'asc' };
            if (prev.direction === 'asc') return undefined;
          }

          if (multiSort) {
            if (prev.direction === 'desc')
              return { key: sortKey, direction: 'changeRateDesc' };
            if (prev.direction === 'changeRateDesc')
              return { key: sortKey, direction: 'asc' };
            if (prev.direction === 'asc')
              return { key: sortKey, direction: 'changeRateAsc' };
            if (prev.direction === 'changeRateAsc') return undefined;
          }

          return undefined;
        }
        return { key: sortKey, direction: 'desc' };
      });
    },
    [],
  );

  const t = useTranslations();

  return (
    <div
      className="relative min-h-80 md:min-h-full"
      ref={tableContainerRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Use CSS Grid for better performance */}
      <table style={{ display: 'grid', overflowX: 'auto', maxWidth: '100%' }}>
        <THeader
          columns={columns}
          sortKey={sortKey}
          handleSort={handleSort}
          tableHeaderClassName={tableHeaderClassName}
        />
        <TableBody
          data={sortedData}
          loading={loading}
          columns={columns}
          scrollElementRef={tableContainerRef}
          onRowClick={onRowClick}
          rowHeightClassName={rowHeightClassName}
          isPortfolioPage={isPortfolioPage}
          isViewAllModal={isViewAllModal}
        />
      </table>

      {!loading && sortedData.length === 0 && (
        <div className="flex h-24 items-center justify-center">
          {error ? (
            <span className="text-red-500">{t('Error loading data')}</span>
          ) : (
            <span className="text-slate-500">{t('No results')}</span>
          )}
        </div>
      )}
    </div>
  );
};

interface TableHeaderProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: any[];
  sortKey:
    | {
        key: string;
        direction: 'asc' | 'desc' | 'changeRateDesc' | 'changeRateAsc';
      }
    | undefined;
  handleSort: (sortKey?: string, multiSort?: boolean) => () => void;
  tableHeaderClassName?: string;
}

function THeader({
  columns,
  sortKey,
  handleSort,
  tableHeaderClassName,
}: TableHeaderProps) {
  return (
    <TableHeader
      style={{
        display: 'grid',
      }}
      className={cn('border-white/10', tableHeaderClassName)}
    >
      <TableRow
        style={{ display: 'flex', width: '100%' }}
        className="hover:bg-transparent"
      >
        {columns.map((col, i) => (
          <TableHead
            key={i}
            style={{
              display: 'flex',
              width: col.size || `${100 / columns.length}%`,
            }}
            className={`h-8 items-center px-3 py-0 text-xs text-slate-400 [&>span]:!block`}
          >
            {!!col.sortKey ? (
              !col.changeRatesortKey ? (
                <SingleSortHeader
                  header={col.header}
                  sortKey={col.sortKey}
                  currentSortKey={sortKey}
                  handleSort={handleSort}
                  className={col.headerClassName}
                />
              ) : (
                <div className="flex items-center">
                  <SingleSortHeader
                    className={cn('gap-0', col.headerClassName)}
                    header={col.header!}
                    sortKey={col.sortKey}
                    multiSort={!!col.changeRatesortKey}
                    currentSortKey={sortKey}
                    handleSort={handleSort}
                  />
                </div>
              )
            ) : (
              <span
                className={cn(
                  'inline-flex w-full whitespace-nowrap',
                  col.headerClassName,
                )}
              >
                {typeof col.header === 'function' ? col.header() : col.header}
              </span>
            )}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}

interface TableBodyProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  loading: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: any[];
  scrollElementRef: React.RefObject<HTMLDivElement | null>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowClick?: (row: any) => void;
  rowHeightClassName?: string;
  isPortfolioPage?: boolean;
  isViewAllModal?: boolean;
}

function TableBody({
  data,
  loading,
  columns,
  scrollElementRef: _scrollElementRef,
  onRowClick,
  rowHeightClassName = 'h-11',
  isPortfolioPage = false,
  isViewAllModal = false,
}: TableBodyProps) {
  const rows = loading ? Array(6).fill({}) : data;

  // Keep the row virtualizer in the lowest component possible to avoid unnecessary re-renders
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 44, // estimate row height for accurate scrollbar dragging
    getScrollElement: () => {
      const element = document.getElementById('page-scroll-container');
      if (!element) {
        console.warn(
          'page-scroll-container not found, falling back to document.body',
        );
        return document.body;
      }
      return element;
    },
    // measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== 'undefined' &&
      navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: 50, // increase overscan for better performance with page scroll
  });

  const getRowBackgroundClass = (idx: number) => {
    if (idx % 2 === 1 && !isViewAllModal) {
      return isPortfolioPage ? 'bg-[#0D0E0F]' : 'bg-white/2';
    }
    return 'bg-transparent';
  };

  const virtualItems = rowVirtualizer.getVirtualItems();

  return (
    <tbody
      style={{
        display: 'grid',
        height: `${rowVirtualizer.getTotalSize()}px`, // tells scrollbar how big the table is
        position: 'relative', // needed for absolute positioning of rows
        minHeight: rows.length > 0 ? `${rows.length * 44}px` : 'auto', // ensure minimum height
      }}
    >
      {virtualItems.map((virtualRow) => {
        const row = rows[virtualRow.index];
        return (
          <TableBodyRow
            key={virtualRow.index}
            row={row}
            virtualRow={virtualRow}
            rowVirtualizer={rowVirtualizer}
            columns={columns}
            onRowClick={onRowClick}
            rowHeightClassName={rowHeightClassName}
            loading={loading}
            getRowBackgroundClass={getRowBackgroundClass}
          />
        );
      })}
    </tbody>
  );
}

interface TableBodyRowProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  row: any;
  virtualRow: VirtualItem;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rowVirtualizer: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowClick?: (row: any) => void;
  rowHeightClassName?: string;
  loading: boolean;
  getRowBackgroundClass: (idx: number) => string;
}

function TableBodyRow({
  row,
  virtualRow,
  rowVirtualizer,
  columns,
  onRowClick,
  rowHeightClassName = 'h-11',
  loading,
  getRowBackgroundClass,
}: TableBodyRowProps) {
  return (
    <tr
      data-index={virtualRow.index} // needed for dynamic row height measurement
      ref={(node) => rowVirtualizer.measureElement(node)} // measure dynamic row height
      style={{
        display: 'flex',
        position: 'absolute',
        transform: `translateY(${virtualRow.start}px)`, // this should always be a `style` as it changes on scroll
        width: '100%',
      }}
      className={cn(
        onRowClick ? 'cursor-pointer' : '',
        getRowBackgroundClass(virtualRow.index),
        'transition-colors hover:bg-white/5',
      )}
      onClick={() => onRowClick?.(row)}
    >
      {columns.map((col, colIdx) => (
        <td
          key={colIdx}
          style={{
            display: 'flex',
            width: col.size || `${100 / columns.length}%`,
          }}
          className={cn(
            rowHeightClassName,
            'items-center px-3 py-0 font-mono text-xs',
          )}
        >
          {loading ? (
            <DefaultSkeleton className="w-20" />
          ) : (
            col.cell(row, virtualRow.index)
          )}
        </td>
      ))}
    </tr>
  );
}
