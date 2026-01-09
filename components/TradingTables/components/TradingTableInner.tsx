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
import { cn } from '@/lib/utils';
import { FC, RefObject, useRef, useEffect } from 'react';
import { useScroll } from 'react-use';
import { useTranslations } from 'next-intl';
import { useIsMobile } from '@/hooks/use-mobile';
import { TradingTableCardList } from './TradingTableCardList';
import { TradingTablesColumn } from '../context/types';

// Extract action buttons from the last column for card view
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getActionButtons = (row: any, columns: TradingTablesColumn[]) => {
  if (columns.length === 0) return undefined;

  const lastColumn = columns[columns.length - 1];

  // Action columns typically have a function as header that returns a button container
  // Check if the header is a function (most action columns are functions)
  if (typeof lastColumn.header === 'function') {
    const lastHeader = lastColumn.header();

    // Check if it's a React element with children (button container)
    if (
      lastHeader &&
      typeof lastHeader === 'object' &&
      'props' in lastHeader &&
      lastHeader.props &&
      typeof lastHeader.props === 'object' &&
      'children' in lastHeader.props
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const props = lastHeader.props as any;

      // Check if children contains button-like content
      // Action columns typically have buttons like "Close All", "Cancel All", etc.
      if (props.children && typeof props.children === 'object') {
        return lastColumn.cell(row);
      }
    }
  }

  return undefined;
};

export interface TradingTableInnerProps {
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
  isVirtualList?: boolean;
  activeTab?: string;
  hideHeader?: boolean;
  disableHover?: boolean;
  disableAlternatingBg?: boolean;
  selectedRowIds?: string[];
  setSelectedRowIds?: (ids: string[]) => void;
}

export const TradingTableInner: FC<TradingTableInnerProps> = ({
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
  activeTab: _activeTab,
  hideHeader = false,
  disableHover = false,
  disableAlternatingBg = false,
  selectedRowIds = [],
  setSelectedRowIds,
}) => {
  const t = useTranslations();
  const isMobile = useIsMobile();
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const lastSelectedIndexRef = useRef<number | null>(null);

  const getRowBackgroundClass = (index: number, rowId?: string) => {
    // Highlight selected rows with hover state
    if (rowId && selectedRowIds.includes(rowId)) {
      return 'bg-[#25272E] hover:bg-[#25272E]';
    }
    if (disableAlternatingBg) {
      return 'bg-transparent';
    }
    if (index % 2 === 1 && !isViewAllModal) {
      return isPortfolioPage ? 'bg-[#0D0E0F]' : 'bg-white/2';
    }
    return 'bg-transparent';
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Handle row click to toggle selection
  const handleRowClick = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    row: any,
    event: React.MouseEvent,
    rowIndex: number,
  ) => {
    if (setSelectedRowIds && row.id) {
      const isSelected = selectedRowIds.includes(row.id);

      // Check if Shift is pressed for range selection
      if (event.shiftKey && lastSelectedIndexRef.current !== null) {
        // Range select: select all rows between last selected and current
        const start = Math.min(lastSelectedIndexRef.current, rowIndex);
        const end = Math.max(lastSelectedIndexRef.current, rowIndex);
        const rangeIds = data
          .slice(start, end + 1)
          .map((r) => r.id)
          .filter(Boolean);

        // Merge with existing selection
        const newSelection = Array.from(
          new Set([...selectedRowIds, ...rangeIds]),
        );
        setSelectedRowIds(newSelection);
        // Don't update lastSelectedIndexRef on shift+click
      }
      // Check if Cmd (Mac) or Ctrl (Windows/Linux) is pressed
      else if (event.metaKey || event.ctrlKey) {
        // Multi-select: toggle this row in the selection
        if (isSelected) {
          setSelectedRowIds(selectedRowIds.filter((id) => id !== row.id));
        } else {
          setSelectedRowIds([...selectedRowIds, row.id]);
        }
        lastSelectedIndexRef.current = rowIndex;
      } else {
        // Single select: if already selected alone, deselect, otherwise select only this row
        if (selectedRowIds.length === 1 && isSelected) {
          setSelectedRowIds([]);
          lastSelectedIndexRef.current = null;
        } else {
          setSelectedRowIds([row.id]);
          lastSelectedIndexRef.current = rowIndex;
        }
      }
    }
    // Call the original onRowClick if it exists
    onRowClick?.(row);
  };

  // Handle clicks outside the table to deselect
  useEffect(() => {
    if (!setSelectedRowIds) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        tableContainerRef.current &&
        !tableContainerRef.current.contains(event.target as Node)
      ) {
        setSelectedRowIds([]);
        lastSelectedIndexRef.current = null;
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setSelectedRowIds]);

  // Reset last selected index when selection is cleared
  useEffect(() => {
    if (selectedRowIds.length === 0) {
      lastSelectedIndexRef.current = null;
    }
  }, [selectedRowIds]);

  const { y: scrollY } = useScroll(
    scrollContainerRef as RefObject<HTMLElement>,
  );

  // Determine if current tab should use card view on mobile
  // Use card view for all tabs on mobile
  const shouldUseCardView = isMobile && !isViewAllModal;

  if (shouldUseCardView) {
    return (
      <TradingTableCardList
        data={data}
        hideHeader={hideHeader}
        columns={columns}
        loading={loading}
        error={error}
        onRowClick={handleRowClick}
        getActionButtons={(row) => getActionButtons(row, columns)}
        selectedRowIds={selectedRowIds}
      />
    );
  }

  return (
    <Table
      containerRef={(node) => {
        scrollContainerRef.current = node;
        tableContainerRef.current = node;
      }}
    >
      {!hideHeader && (
        <TableHeader
          className={cn(
            '[&_tr]:border-white-300 sticky top-0 z-20 [&_tr]:border-b',
            scrollY > 0 && 'bg-white/1 backdrop-blur-[200px]',
            tableHeaderClassName,
          )}
        >
          <TableRow className="hover:bg-transparent">
            {columns.map((col, index) => {
              return (
                <TableHead
                  key={index}
                  className={cn(
                    'h-8 px-3 py-0 text-xs text-slate-400 [&>span]:!block [&>span]:!w-full',
                    col.headerClassName,
                  )}
                >
                  {typeof col.header === 'function' ? col.header() : col.header}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
      )}
      <TableBody onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        {data.length ? (
          data.map((row, dataIndex) => (
            <TableRow
              key={dataIndex}
              className={cn(
                onRowClick ? 'cursor-pointer' : '',
                getRowBackgroundClass(dataIndex, row.id),
                disableHover && 'hover:bg-transparent',
              )}
              onClick={(e) => handleRowClick(row, e, dataIndex)}
            >
              {columns.map((col, index) => (
                <TableCell
                  key={index}
                  className={cn(
                    rowHeightClassName,
                    'px-3 py-0 font-mono text-xs',
                  )}
                >
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {col.cell(row as any, dataIndex)}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : loading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <TableRow key={index} className={cn(getRowBackgroundClass(index))}>
              {columns.map((_col, colIndex) => (
                <TableCell
                  key={colIndex}
                  className={cn(rowHeightClassName, 'py-0 font-mono text-xs')}
                >
                  <DefaultSkeleton className="w-20" />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columns.length} className="h-24 text-center">
              {error ? (
                t('Error loading data')
              ) : (
                <span className="text-slate-500">{t('No results')}</span>
              )}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
