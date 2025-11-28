import { useQueryCrossMarginHistory } from '@/app/credit/hooks/useQueryCrossMarginHistory';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { UserHistoryResponse } from 'superstack-wallet-sdk';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import numbro from 'numbro';

type TableRow = UserHistoryResponse['operations'][number];

const operationTypeMap: Record<string, string> = {
  AddMargin: 'Add Margin',
  RemoveMargin: 'Remove Collateral',
  Borrow: 'Borrow',
  Repay: 'Repay',
};

export function useCreditOrderHistory() {
  const t = useTranslations();
  const { data: crossMarginHistory, isLoading } = useQueryCrossMarginHistory();
  const operations = useMemo(
    () => crossMarginHistory?.operations ?? [],
    [crossMarginHistory],
  );

  const columns = useMemo(() => {
    return [
      {
        header: <BasicTextHeader title={t('Time')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <DateTimeCell unixTimestamp={row.created_at / 1000} align="left" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Action')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span className="font-sans text-sm">
              {operationTypeMap[row.operation_type] || row.operation_type}
            </span>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span>
              {numbro(row.amount).format({
                thousandSeparated: true,
              })}{' '}
              {row.symbol}
            </span>
          );
        },
      },
    ];
  }, [t]);

  return {
    columns,
    data: operations,
    loading: isLoading,
  };
}
