import { useQueryCrossMarginHistory } from '@/app/credit/hooks/useQueryCrossMarginHistory';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TableRow = any;

export function useCreditPositionHistory() {
  const t = useTranslations();
  const { data: crossMarginHistory, isLoading } = useQueryCrossMarginHistory();
  const positionHistory = useMemo(
    // () => crossMarginHistory?.positions ?? [],
    () => [],
    [crossMarginHistory],
  );

  const columns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Opened at')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <DateTimeCell unixTimestamp={row.created_at / 1000} align="left" />
          );
        },
      },
      {
        header: <DateTimeHeader title={t('Closed at')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <DateTimeCell unixTimestamp={row.closed_at / 1000} align="left" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Borrow Amount')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span>
              {numbro(row.borrowed_amount).format({
                thousandSeparated: true,
              })}{' '}
              USDC
            </span>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Margin Amount')} align="left" />,
        cell: () => {
          return <span>-</span>;
          // return (
          //   row.collateral_assets[CollateralAsset.HypercoreSpotBTC] && (
          //     <span>
          //       {numbro(
          //         row.collateral_assets[CollateralAsset.HypercoreSpotBTC]
          //           .amount,
          //       ).format({
          //         thousandSeparated: true,
          //       })}{' '}
          //       BTC
          //     </span>
          //   )
          // );
        },
      },
      {
        header: <BasicTextHeader title={t('Interest Amount')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <span>
              {numbro(row.interest_cost).format({
                output: 'currency',
                currencySymbol: '$',
                currencyPosition: 'prefix',
                thousandSeparated: true,
              })}
            </span>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Repaid Amount')} align="left" />,
        cell: (row: TableRow) => {
          return row.repaid_amount ? (
            <span>
              {numbro(row.repaid_amount).format({
                thousandSeparated: true,
              })}{' '}
              USDC
            </span>
          ) : (
            <div className="text-slate-500">-</div>
          );
        },
      },
    ];
  }, [t]);

  return {
    columns,
    data: positionHistory,
    loading: isLoading,
  };
}
