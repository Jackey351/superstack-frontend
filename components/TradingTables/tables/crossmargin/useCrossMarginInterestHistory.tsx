import { InterestHistoryResponse } from '@/api/crossMargin';
import { useQueryInterestHistory } from '@/app/margin/hooks/useQueryInterestHistory';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { TokenNameCell } from '../../cells/TokenName';

type TableRow = InterestHistoryResponse['data'][number];

export function useCrossMarginInterestHistory({
  limit,
  offset,
  enabled = true,
}: {
  limit?: number;
  offset?: number;
  enabled?: boolean;
} = {}) {
  const t = useTranslations();
  const { data, isLoading, refetch } = useQueryInterestHistory({
    limit,
    offset,
    enabled,
  });

  const records = useMemo(() => data?.data ?? [], [data]);

  const columns = useMemo(() => {
    return [
      {
        header: <BasicTextHeader title={t('Time')} align="left" />,
        cell: (row: TableRow) => {
          return <DateTimeCell unixTimestamp={row.created_at} align="left" />;
        },
      },
      {
        header: <BasicTextHeader title={t('Coin')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <TokenNameCell
              usePerpsIcon
              displayName={row.symbol}
              symbol={row.symbol}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Interest Paid')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span>
              {new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 8,
              }).format(Number(row.amount))}{' '}
              {row.symbol}
            </span>
          );
        },
      },
    ];
  }, [t]);

  useEffect(() => {
    const listener = () => {
      setTimeout(() => {
        refetch();
      }, 1000);
    };
    window.addEventListener('corss-margin-refresh', listener);
    return () => {
      window.removeEventListener('corss-margin-refresh', listener);
    };
  }, [refetch]);

  return {
    columns,
    data: records,
    loading: isLoading,
    totalCount: data?.count ?? 0,
    refetch,
  };
}
