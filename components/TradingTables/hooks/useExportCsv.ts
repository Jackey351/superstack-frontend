/* eslint-disable @typescript-eslint/no-explicit-any */
import { TradingTablesColumn } from '@/components/TradingTables/context/types';
import { isAddress as isSolanaAddress } from '@solana/kit';
import { isAddress as isEVMAddress } from 'viem';
import React, { useCallback } from 'react';

export const extractHeaderText = (
  header: React.ReactNode | (() => React.ReactNode),
): string => {
  try {
    let headerElement: React.ReactNode;

    if (typeof header === 'function') {
      headerElement = header();
    } else {
      headerElement = header;
    }

    if (React.isValidElement(headerElement)) {
      const props = headerElement.props as any;
      if (props.title) {
        return props.title;
      }
      if (props.children && typeof props.children === 'string') {
        return props.children;
      }
    }

    if (typeof headerElement === 'string') {
      return headerElement;
    }

    return 'Column';
  } catch {
    return 'Column';
  }
};

const extractCellValue = (
  row: any,
  cell: (row: any) => React.ReactNode,
): string => {
  try {
    const cellElement = cell(row);

    if (typeof cellElement === 'string' || typeof cellElement === 'number') {
      return String(cellElement);
    }

    if (React.isValidElement(cellElement)) {
      const props = cellElement.props as any;
      if (props.text !== undefined) return String(props.text);

      if (props.children && typeof props.children === 'string') {
        return props.children;
      }
      if (props.entryPx && props.perpDetailList?.length > 0) {
        const perpDetail = props.perpDetailList?.find(
          (d: { name: string }) => d.name === props.id,
        );
        const unrealizedPnL = props.isLong
          ? Number(perpDetail?.markPx ?? 0) * props.size -
            props.entryPx * props.size
          : props.entryPx * props.size -
            Number(perpDetail?.markPx ?? 0) * props.size;
        return String(unrealizedPnL);
      }
      if (props.children && typeof props.children === 'object') {
        if (props.children.props?.amount) {
          return (
            (props.children.props?.prefix ?? '') + props.children.props.amount
          );
        }
        return props.children.find(
          (item: { props: { value: string } }) =>
            item.props.value &&
            (isSolanaAddress(item.props.value) ||
              isEVMAddress(item.props.value)),
        )?.props.value;
      }

      if (cellElement.type && typeof cellElement.type === 'function') {
        if (props.filledInPercentage !== undefined) {
          return props.filledInPercentage + '%';
        }
      }
      if (props.amount && props.prefix) {
        return props.prefix + props.amount;
      }
    }

    return '';
  } catch {
    return '';
  }
};

const downloadCSV = (csvContent: string, filename: string) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const escapeCSVValue = (value: string): string => {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

export interface UseExportCSVOptions {
  filenamePrefix?: string;
  includeTimestamp?: boolean;
  dateFormat?: (date: Date) => string;
}

export const useExportCSV = (options: UseExportCSVOptions = {}) => {
  const {
    filenamePrefix = 'data',
    includeTimestamp = true,
    dateFormat = (date: Date) => date.toISOString().split('T')[0],
  } = options;

  const exportToCSV = useCallback(
    (data: any[], columns: TradingTablesColumn[], customFilename?: string) => {
      try {
        const headers = columns.map((col) =>
          typeof (col as any).getRawHeader === 'function'
            ? (col as any).getRawHeader(col)
            : extractHeaderText(col.header),
        );

        const rows = data.map((row) =>
          columns.map((col) =>
            typeof (col as any).getRawData === 'function'
              ? (col as any).getRawData(row)
              : extractCellValue(row, col.cell),
          ),
        );

        const csvContent = [
          headers.join(','),
          ...rows.map((row) =>
            row.map((cell) => escapeCSVValue(String(cell))).join(','),
          ),
        ].join('\n');
        let filename = customFilename;
        if (!filename) {
          const timestamp = includeTimestamp
            ? `_${dateFormat(new Date())}`
            : '';
          filename = `${filenamePrefix}${timestamp}.csv`;
        }

        downloadCSV(csvContent, filename);

        return true;
      } catch (error) {
        console.error('CSV export failed:', error);
        return false;
      }
    },
    [includeTimestamp, dateFormat, filenamePrefix],
  );

  const createExporter = useCallback(
    (data: any[], columns: TradingTablesColumn[]) => {
      return (customFilename?: string) =>
        exportToCSV(data, columns, customFilename);
    },
    [exportToCSV],
  );

  return {
    exportToCSV,
    createExporter,
  };
};
