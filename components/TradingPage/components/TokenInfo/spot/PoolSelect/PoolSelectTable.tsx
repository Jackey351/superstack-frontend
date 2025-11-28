'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FC, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { usePoolSelectTable } from './usePoolSelectTable';
import { usePoolSelectData } from './usePoolSelectData';
import { ArrowDown } from 'lucide-react';
import { ArrowUp } from 'lucide-react';

const PoolSelectTable: FC<{
  setIsOpen: (isOpen: boolean) => void;
}> = ({ setIsOpen }) => {
  const { data, handleRowClick, setSortBy, sortBy } =
    usePoolSelectData(setIsOpen);
  const { columns } = usePoolSelectTable();

  const handleSort = useCallback(
    (sortKey?: string) => () => {
      if (!sortKey) {
        return;
      }
      setSortBy((prev) => {
        if (prev?.key === sortKey) {
          if (prev.direction === 'asc') {
            return { key: sortKey, direction: 'desc' };
          }
          return { key: sortKey, direction: 'asc' };
        }
        return { key: sortKey, direction: 'asc' };
      });
    },
    [setSortBy],
  );

  return (
    <div className={cn('relative h-full overflow-y-auto')}>
      <Table>
        <TableHeader className="sticky top-0 z-20 [&_tr]:border-none">
          <TableRow className="hover:bg-transparent">
            {columns.map((col, index) => {
              return (
                <TableHead
                  key={index}
                  className={cn(
                    'px-3 text-slate-500',
                    sortBy && col.sortKey === sortBy.key ? 'text-slate-50' : '',
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center',
                      index === 0 ? 'justify-start' : 'justify-end',
                    )}
                  >
                    {col.sortKey && (
                      <span
                        className={cn(
                          'mr-1 inline-flex cursor-pointer transition-colors duration-200',
                          sortBy && col.sortKey === sortBy.key
                            ? 'opacity-100'
                            : 'opacity-0',
                        )}
                        onClick={handleSort(col.sortKey)}
                      >
                        {sortBy?.direction === 'asc' ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )}
                      </span>
                    )}
                    {!!col.sortKey ? (
                      <span
                        className="inline-flex cursor-pointer whitespace-nowrap transition-colors duration-200"
                        onClick={handleSort(col.sortKey)}
                      >
                        {typeof col.header === 'function'
                          ? col.header()
                          : col.header}
                      </span>
                    ) : (
                      <span className="inline-flex whitespace-nowrap">
                        {typeof col.header === 'function'
                          ? col.header()
                          : col.header}
                      </span>
                    )}
                  </div>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            <>
              {data.map((row, index) => (
                <TableRow
                  key={index}
                  className={cn(
                    'cursor-pointer border-none [&_div]:min-w-[unset]',
                    {
                      'bg-white-300': true,
                    },
                  )}
                  onClick={handleRowClick()}
                >
                  {columns.map((col, index) => (
                    <TableCell key={index} className={cn('h-15 p-0 px-3')}>
                      {col.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </>
          ) : (
            Array.from({ length: 2 }).map((_, index) => (
              <TableRow key={index}>
                {columns.map((col, index) => (
                  <TableCell key={index} className={cn('h-15 p-0 px-3')}>
                    {col.skeleton}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default PoolSelectTable;
