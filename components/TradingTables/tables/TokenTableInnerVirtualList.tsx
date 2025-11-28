'use client';

import { PerpsTimeframe } from '@/api/perps';
import { getSpotTokenLink } from '@/app/markets/hooks/useSpotTableColumns';
import { SingleSortHeader } from '@/app/perps/components/Table/SingleSortHeader';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { scrollTopRecordAtom } from '@/context/misc';
import { cn, getPath } from '@/lib/utils';
import { useVirtualizer, VirtualItem } from '@tanstack/react-virtual';
import { useAtom } from 'jotai';
import { LoaderIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import {
  FC,
  memo,
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const Row = memo(
  ({
    type,
    virtualRow,
    columns,
    timeframe,
    containerRef,
    sortedData,
    columnsLength,
    rowHeightClassName,
    firstColumnClassName,
    onRowClick,
    isFixedActionColumn,
  }: {
    type: 'perps' | 'spot';
    virtualRow: VirtualItem;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    columns: any[];
    timeframe?: PerpsTimeframe;
    containerRef: RefObject<HTMLDivElement | null>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sortedData: any[];
    columnsLength: number;
    rowHeightClassName?: string;
    firstColumnClassName: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onRowClick?: (row: any) => void;
    isFixedActionColumn?: boolean;
  }) => {
    const idx = virtualRow.index;
    const row = sortedData[idx];

    return (
      <TableRow
        key={idx}
        className={cn(
          onRowClick ? 'cursor-pointer' : '',
          'group',
          `absolute w-fit`,
        )}
        style={{
          transform: `translateY(${virtualRow.start}px)`,
        }}
        // onClick={() => {
        //   onRowClick?.(row);
        // }}
      >
        {columns.map((col, index) => (
          <TableCell
            key={index}
            className={cn(
              rowHeightClassName,
              'p-0',
              index === 0
                ? cn(
                    'sticky left-0 text-left backdrop-blur-[50px]',
                    firstColumnClassName,
                  )
                : isFixedActionColumn && index === columns.length - 1
                  ? 'sticky right-0 min-w-[140px] backdrop-blur-[50px]'
                  : 'min-w-[140px] text-right',
            )}
            style={{
              ...(index !== 0 && {
                width: `${(containerRef.current?.scrollWidth ?? 0) / (columnsLength - 1)}px`,
              }),
            }}
          >
            {index === 0 ? (
              <div
                className={`flex gap-4 ${index === 0 ? 'justify-start' : 'justify-end'} px-4`}
              >
                {col.cell(row, timeframe)}
                {
                  <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-2 h-px bg-white/[0.005] group-hover:hidden" />
                }
                {
                  <div className="pointer-events-none absolute top-0 right-0 left-0 z-2 h-px" />
                }
              </div>
            ) : (
              <Link
                href={
                  type === 'spot'
                    ? (getSpotTokenLink(row) ?? '')
                    : `/perps/${row.perpId}`
                }
                prefetch
                className="relative -mx-4 -my-3 contents px-4 py-3"
                onClick={(e) => {
                  e.stopPropagation();
                  // setScrollTop(containerRef.current?.scrollTop ?? 0);
                }}
              >
                <div
                  className={`flex gap-4 ${index === 0 ? 'justify-start' : 'justify-end'} px-4`}
                >
                  {col.cell(row, timeframe)}
                  {
                    <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-2 h-px bg-white/[0.005] group-hover:hidden" />
                  }
                  {
                    <div className="pointer-events-none absolute top-0 right-0 left-0 z-2 h-px" />
                  }
                </div>
              </Link>
            )}
          </TableCell>
        ))}
      </TableRow>
    );
  },
);
Row.displayName = 'Row';

const HeaderRow = ({
  children,
}: {
  children: React.ReactNode;
  containerRef: RefObject<HTMLDivElement | null>;
}) => {
  return (
    <TableRow className={cn('rounded-t-lg hover:bg-transparent')}>
      {children}
    </TableRow>
  );
};

export const TokenTableInnerVirtualList: FC<{
  type: 'perps' | 'spot';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  loading: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: any[];
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowClick?: (row: any) => void;
  firstColumnClassName?: string;
  tableHeaderClassName?: string;
  rowHeightClassName?: string;
  isPortfolioPage?: boolean;
  isViewAllModal?: boolean;
  timeframe?: PerpsTimeframe;
  selectedChain?: string;
  hasMore?: boolean;
  offset?: number;
  hasLoadMoreError?: boolean;
  isFixedActionColumn?: boolean;
  handleLoadMore?: () => void;
}> = ({
  type,
  data,
  loading,
  columns,
  onMouseEnter,
  onMouseLeave,
  onRowClick,
  tableHeaderClassName,
  firstColumnClassName = 'w-[220px] min-w-[220px]',
  rowHeightClassName = 'h-15',
  timeframe,
  selectedChain,
  hasMore,
  offset,
  hasLoadMoreError,
  handleLoadMore,
  isFixedActionColumn,
}) => {
  const t = useTranslations();
  const containerRef = useRef<HTMLDivElement>(null);
  // const { tokenTableInnerVirtualListContainerRef: containerRef } = useMisc();

  const [sortKey, setSortKey] = useState<{
    key: string;
    direction: 'asc' | 'desc' | 'changeRateDesc' | 'changeRateAsc';
  }>();
  const [scrollTopRecord, setScrollTopRecord] = useAtom(scrollTopRecordAtom);
  const tickingRef = useRef(false);
  const handleScroll = () => {
    if (!tickingRef.current) {
      tickingRef.current = true;
      requestAnimationFrame(() => {
        setScrollTopRecord((prev) => ({
          ...prev,
          [type]: containerRef.current?.scrollTop ?? 0,
        }));
        tickingRef.current = false;
      });
    }
  };

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    if (scrollTopRecord[type]) {
      containerRef.current.scrollTop = scrollTopRecord[type];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const sortedData = useMemo(() => {
    if (!sortKey) {
      return data;
    }

    const sortFn = columns.find((col) => col.sortKey === sortKey.key)?.sortFn;

    return data.toSorted((a, b) => {
      if (sortFn) {
        return sortFn(sortKey.key, sortKey.direction, a, b, timeframe);
      }

      return sortKey.direction === 'asc'
        ? Number(getPath(a, sortKey.key)) - Number(getPath(b, sortKey.key))
        : Number(getPath(b, sortKey.key)) - Number(getPath(a, sortKey.key));
    });
  }, [sortKey, columns, data, timeframe]);

  const virtualizer = useVirtualizer({
    count: sortedData.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => 60,
    overscan: 5,
    measureElement: (el) => el?.getBoundingClientRect().height,
  });

  const columnsLength = columns.length;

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
    [setSortKey],
  );

  return (
    <div
      key={selectedChain}
      className="relative h-full overflow-y-auto rounded-lg"
      ref={containerRef}
      onScroll={handleScroll}
    >
      <Table
        tableContainerClassName="h-fit sticky top-0 w-full z-2"
        overflowXHidden={false}
      >
        <TableHeader
          className={tableHeaderClassName}
          style={{
            boxShadow: '0 1px 0 0 rgba(255, 255, 255, 0.05)',
            position: 'relative',
          }}
        >
          <HeaderRow containerRef={containerRef}>
            {columns.map((col, index) => (
              <TableHead
                key={index}
                className={cn(
                  'relative border-b border-transparent p-0 px-4',
                  'px-4 text-slate-500 select-none',
                  index === 0
                    ? cn(
                        'sticky left-0 z-10 w-[320px] min-w-[320px] text-left backdrop-blur-md',
                        firstColumnClassName,
                      )
                    : isFixedActionColumn && index === columns.length - 1
                      ? 'sticky right-0 z-10 w-[140px] min-w-[140px] text-right backdrop-blur-md'
                      : 'z-5 min-w-[140px] text-right',
                )}
                style={{
                  ...(index !== 0 && {
                    width: `${(containerRef.current?.scrollWidth ?? 0) / (columnsLength - 1)}px`,
                  }),
                }}
              >
                {!!col.sortKey ? (
                  !col.changeRatesortKey && !col.multiSort ? (
                    <div className="flex items-center justify-end">
                      <SingleSortHeader
                        header={col.header}
                        sortKey={col.sortKey}
                        currentSortKey={sortKey}
                        handleSort={handleSort}
                      />
                    </div>
                  ) : (
                    <div className="relative flex items-center justify-end">
                      <SingleSortHeader
                        className="gap-0"
                        header={col.header!}
                        sortKey={col.sortKey}
                        multiSort={!!col.changeRatesortKey || !!col.multiSort}
                        currentSortKey={sortKey}
                        handleSort={handleSort}
                      />
                    </div>
                  )
                ) : (
                  <span
                    className={cn(
                      'inline-flex whitespace-nowrap',
                      col.headerClassName,
                    )}
                  >
                    {typeof col.header === 'function'
                      ? col.header()
                      : col.header}
                  </span>
                )}
              </TableHead>
            ))}
          </HeaderRow>
          <tr className="absolute top-0 bottom-0 left-0 -z-1 w-full border-none bg-transparent backdrop-blur-md" />
        </TableHeader>
      </Table>
      <Table overflowXHidden={false}>
        <TableBody
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          style={{
            ...(selectedChain !== 'solana' && {
              height: `${virtualizer.getTotalSize()}px`,
              // width: '100%',
              // position: 'relative',
            }),
          }}
        >
          {virtualizer.getVirtualItems().map((virtualRow) => (
            <Row
              type={type}
              key={virtualRow.index}
              virtualRow={virtualRow}
              columns={columns}
              timeframe={timeframe}
              containerRef={containerRef}
              sortedData={sortedData}
              columnsLength={columnsLength}
              rowHeightClassName={rowHeightClassName}
              firstColumnClassName={firstColumnClassName}
              onRowClick={onRowClick}
              isFixedActionColumn={isFixedActionColumn}
            />
          ))}

          {selectedChain === 'solana' && hasLoadMoreError && (
            <TableRow
              className="border-none"
              style={{
                transform: `translateY(${virtualizer.getTotalSize()}px)`,
              }}
            >
              <TableCell colSpan={columns.length} className="p-0">
                <div className="flex flex-col items-center gap-2 py-4">
                  <span className="text-sm text-red-500">
                    {t('Failed to load more data')}
                  </span>
                  <Button
                    variant="link"
                    onClick={handleLoadMore}
                    className="flex items-center gap-2 text-sm"
                  >
                    {t('Try Again')}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}

          {selectedChain === 'solana' && hasMore && !hasLoadMoreError && (
            <TableRow
              className="cursor-pointer border-none"
              style={{
                transform: `translateY(${virtualizer.getTotalSize()}px)`,
              }}
            >
              <TableCell colSpan={columns.length} className="p-0">
                <div className="flex justify-center py-4">
                  <Button
                    variant="link"
                    disabled={loading}
                    onClick={handleLoadMore}
                    className="flex items-center gap-2"
                  >
                    {loading && <LoaderIcon className="size-4 animate-spin" />}
                    {t(loading ? 'Loading' : 'Load More')}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}

          {loading &&
            Array.from({ length: 30 }).map((_, skeletonIndex) => (
              <TableRow
                key={`skeleton-${skeletonIndex}`}
                className="border-none"
                style={{
                  ...(offset &&
                    offset > 0 && {
                      transform: `translateY(${virtualizer.getTotalSize()}px)`,
                    }),
                }}
              >
                <TableCell
                  className={cn(
                    'border-b border-transparent p-0 px-4',
                    'sticky left-0 z-1 w-[320px] min-w-[320px] text-left backdrop-blur-md',
                    rowHeightClassName,
                    firstColumnClassName,
                  )}
                >
                  <MarketSkeleton className="h-10" />
                </TableCell>
                {columns.slice(1).map((_, cellIndex) => (
                  <TableCell
                    key={cellIndex}
                    className={cn(
                      'min-w-[140px] border-b border-transparent p-0 px-4 text-right',
                      rowHeightClassName,
                    )}
                  >
                    <DefaultSkeleton className="ml-auto h-4 w-20" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
        {/* {!loading && sortedData.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columns.length} className="h-24 text-center">
              {error ? (
                t('Error loading data')
              ) : (
                <span className="text-slate-500">{t('No results')}</span>
              )}
            </TableCell>
          </TableRow>
        )} */}
      </Table>
    </div>
  );
};
