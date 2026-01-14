import { OperationHistoryResponse } from '@/api/crossMargin';
import { useQueryOperationHistory } from '@/app/margin/hooks/useQueryOperationHistory';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { getCollateralDisplaySymbol } from '@/lib/utils';

type TableRow = OperationHistoryResponse['data'][number];

export function useCrossMarginOrderHistory() {
  const t = useTranslations();
  const { data, isLoading } = useQueryOperationHistory();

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
        header: <BasicTextHeader title={t('Action')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span className="font-sans text-sm capitalize">
              {row.event_type}
            </span>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span>
              {new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 8,
              }).format(Number(row.amount))}{' '}
              {getCollateralDisplaySymbol(row.symbol)}
            </span>
          );
        },
      },
    ];
  }, [t]);

  return {
    columns,
    data: records,
    loading: isLoading,
  };
}
