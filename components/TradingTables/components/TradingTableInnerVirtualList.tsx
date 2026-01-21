'use client';

import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn, getPath } from '@/lib/utils';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useTranslations } from 'next-intl';
import {
  FC,
  RefObject,
  useCallback,
  useMemo,
  useRef,
  useState,
  useEffect,
} from 'react';
import { useScroll } from 'react-use';
import { useMounted } from '@/hooks/use-mounted';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { usePerpsTableColumns } from '@/app/perps/hooks/usePerpsTableColumns';
import { TradingTableCardList } from './TradingTableCardList';
import { useIsMobile } from '@/hooks/use-mobile';
import { getActionButtons } from './TradingTableInner';

const widthsCache = new Map<string, number[]>();

function simpleHash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (h * 33) ^ s.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

function makeTableFingerprint(
  tableId: string | undefined,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: any[],
  pathname: string,
) {
  if (tableId && tableId.trim().length) return `table:${tableId}`;
  const colIds = columns.map((c, idx) => {
    return (
      c.sortKey ??
      c.id ??
      (typeof c.header === 'string' ? c.header : `col${idx}`)
    );
  });
  return `auto:${simpleHash(colIds.join('|') + '|' + pathname)}`;
}

function storageKeyForFingerprint(fp: string) {
  return `trading-table-widths:${fp}`;
}

function saveWidthsToStorage(fp: string, widths: number[]) {
  try {
    const payload = { widths, ts: Date.now() };
    localStorage.setItem(storageKeyForFingerprint(fp), JSON.stringify(payload));
  } catch (_e) {}
}

function readWidthsFromStorage(fp: string): number[] | null {
  try {
    const s = localStorage.getItem(storageKeyForFingerprint(fp));
    if (!s) return null;
    const parsed = JSON.parse(s);
    if (parsed && Array.isArray(parsed.widths)) return parsed.widths;
  } catch (_e) {}
  return null;
}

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

export const TradingTableInnerVirtualList: FC<{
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
  tableId?: string;
  selectedRowIds?: string[];
  setSelectedRowIds?: (ids: string[]) => void;
}> = ({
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
  tableId,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sortKey, setSortKey] = useState<{
    key: string;
    direction: 'asc' | 'desc' | 'changeRateDesc' | 'changeRateAsc';
  }>();
  const [columnWidths, setColumnWidths] = useState<number[]>([]);
  const [columnsRendered, setColumnsRendered] = useState(false);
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

  const virtualizer = useVirtualizer({
    count: loading ? 6 : sortedData.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => 44,
    overscan: 5,
    measureElement: (el) => el?.getBoundingClientRect().height,
  });
  const t = useTranslations();
  const getRowBackgroundClass = (idx: number) => {
    if (idx % 2 === 1 && !isViewAllModal) {
      return isPortfolioPage ? 'bg-[#0D0E0F]' : 'bg-white/2';
    }
    return 'bg-transparent';
  };

  const { y: scrollY } = useScroll(containerRef as RefObject<HTMLElement>);
  const columnsLength = columns.length;

  const pathname =
    typeof window !== 'undefined' && window.location
      ? window.location.pathname
      : '';
  const fingerprint = useMemo(
    () => makeTableFingerprint(tableId, columns, pathname),
    [tableId, columns, pathname],
  );

  // save debounce ref
  const saveTimeoutRef = useRef<number | null>(null);
  const saveWidthsDebounced = useCallback(
    (widths: number[]) => {
      widthsCache.set(fingerprint, widths);
      if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = window.setTimeout(() => {
        saveWidthsToStorage(fingerprint, widths);
        saveTimeoutRef.current = null;
      }, 300);
    },
    [fingerprint],
  );

  useEffect(() => {
    const cached = widthsCache.get(fingerprint);
    if (cached && cached.length === columns.length) {
      setColumnWidths(cached);
      return;
    }
    try {
      const persisted = readWidthsFromStorage(fingerprint);
      if (persisted && persisted.length === columns.length) {
        widthsCache.set(fingerprint, persisted);
        setColumnWidths(persisted);
      }
    } catch (_e) {}
  }, [fingerprint, columns.length]);

  const getColumnWidth = useCallback(
    (colIdx: number) => {
      return columnWidths[colIdx]
        ? `${columnWidths[colIdx]}px`
        : `${(containerRef.current?.clientWidth ?? 0) / columnsLength}px`;
    },
    [columnWidths, columnsLength],
  );

  const calculateColumnWidths = useCallback(() => {
    if (!containerRef.current) return;

    const newWidths: number[] = [];

    for (let colIdx = 0; colIdx < columnsLength; colIdx++) {
      const cellElements = containerRef.current.querySelectorAll(
        `.trading-table-cell-${colIdx}`,
      );

      if (cellElements.length === 0) {
        setColumnsRendered(false);
      } else {
        setColumnsRendered(true);
      }

      let maxWidth = 0;
      cellElements.forEach((element) => {
        const width = element.scrollWidth;
        if (width > maxWidth) {
          maxWidth = width;
        }
      });
      // maxWidth += 24; // padding-x
      // Set minimum width to avoid columns being too narrow
      const minWidth =
        (containerRef.current?.clientWidth
          ? containerRef.current?.clientWidth - 10
          : 0) / columnsLength;
      newWidths.push(Math.max(maxWidth, minWidth));
    }
    setColumnWidths(newWidths);
    saveWidthsDebounced(newWidths);
  }, [columnsLength, saveWidthsDebounced]);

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

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      calculateColumnWidths();
    }, 1000);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        calculateColumnWidths();
      });
      resizeObserver.observe(containerRef.current);
    }

    const onWinResize = () => calculateColumnWidths();
    window.addEventListener('resize', onWinResize);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', onWinResize);
      if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [calculateColumnWidths]);

  const isMobile = useIsMobile();

  const shouldUseCardView = isMobile && !isViewAllModal;

  if (shouldUseCardView) {
    return (
      <TradingTableCardList
        data={data}
        columns={columns}
        loading={loading}
        error={error}
        onRowClick={onRowClick}
        getActionButtons={(row) => getActionButtons(row, columns)}
      />
    );
  }

  return (
    <div
      className="relative flex min-h-80 flex-col overflow-y-auto md:min-h-full"
      ref={containerRef}
    >
      <Table
        tableContainerClassName="h-fit sticky top-0 w-full z-20"
        overflowXHidden={false}
      >
        <TableHeader
          className={cn(
            '[&_tr]:border-white-300 [&_tr]:border-b',
            scrollY > 0 && '!bg-transparent backdrop-blur-[200px]',
            tableHeaderClassName,
          )}
        >
          <TableRow className="hover:bg-transparent">
            {columns.map((col, i) => (
              <TableHead
                key={i}
                className={`h-8 px-3 py-0 text-xs text-slate-400 [&>span]:!block`}
                style={{
                  width: getColumnWidth(i),
                  minWidth: getColumnWidth(i),
                  maxWidth: getColumnWidth(i),
                  overflow: 'hidden',
                }}
              >
                {/* {typeof col.header === 'function' ? col.header() : col.header} */}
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
          </TableRow>
        </TableHeader>
      </Table>
      <div className="h-full w-full flex-1">
        <Table className="min-w-full" overflowXHidden={false}>
          <TableBody onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const idx = virtualRow.index;
              const row = loading ? {} : sortedData[idx];
              return (
                <TableRow
                  key={virtualRow.index}
                  className={cn(
                    onRowClick ? 'cursor-pointer' : '',
                    getRowBackgroundClass(virtualRow.index),
                    `absolute w-fit`,
                  )}
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((col, colIdx) => (
                    <TableCell
                      key={colIdx}
                      className={cn(
                        rowHeightClassName,
                        'px-3 py-0 font-mono text-xs',
                      )}
                      style={{
                        width: getColumnWidth(colIdx),
                        minWidth: getColumnWidth(colIdx),
                        maxWidth: getColumnWidth(colIdx),
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        className={cn(
                          'flex h-full items-center gap-4',
                          `trading-table-cell-${colIdx}`,
                          !columnsRendered && 'opacity-0',
                        )}
                      >
                        {loading ? (
                          <DefaultSkeleton className="w-20" />
                        ) : (
                          col.cell(row, idx)
                        )}
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
          {!loading && sortedData.length === 0 && (
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {error ? (
                    t('Error loading data')
                  ) : (
                    <span className="text-slate-500">{t('No results')}</span>
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          )}
        </Table>
      </div>
    </div>
  );
};
