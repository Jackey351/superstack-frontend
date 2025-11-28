import { fetchHyperbeatDnAllocations } from '@/api/hyperbeat';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

type TableRow = Awaited<
  ReturnType<typeof fetchHyperbeatDnAllocations>
>['data']['positions'][number];

export function useHyperbeatDnVaultPositions(
  symbol?: string,
  {
    enabled,
  }: {
    enabled?: boolean;
  } = {
    enabled: true,
  },
) {
  const t = useTranslations();

  const {
    data: dnVaultPositionsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      'hyperbeat-dn-allocations',
      symbol?.toLowerCase() as 'dnhype' | 'dnpump',
    ],
    queryFn: ({ queryKey: [, symbol] }) => fetchHyperbeatDnAllocations(symbol),
    enabled: enabled && !!symbol,
  });

  const dnVaultPositionsColumns = useMemo(() => {
    return [
      {
        header: <BasicTextHeader title={`${t('Position')}`} align="left" />,
        cell: (row: TableRow) => {
          return (
            <BasicTextCell
              text={row.position}
              align="left"
              className="font-sans text-sm"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={`${t('Side')}`} align="left" />,
        cell: (row: TableRow) => {
          return row.side ? (
            <BasicTextCell
              text={t(row.side)}
              align="left"
              className={cn('font-sans text-sm capitalize', {
                'text-green-100': row.side === 'long',
                'text-red-100': row.side === 'short',
              })}
            />
          ) : (
            <div className="text-slate-500">-</div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Leverage')} align="left" />,
        cell: (row: TableRow) => {
          return row.leverage ? (
            <BasicNumberCell amount={row.leverage} prefix="x" align="left" />
          ) : (
            <div className="text-slate-500">-</div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Position Value')} align="left" />,
        cell: (row: TableRow) => {
          return <BasicNumberCell amount={row.value} prefix="$" align="left" />;
        },
      },
      {
        header: <BasicTextHeader title={t('Margin')} align="left" />,
        cell: (row: TableRow) => {
          return row.positionValue ? (
            <BasicNumberCell
              amount={row.positionValue}
              prefix="$"
              align="left"
            />
          ) : (
            <div className="text-slate-500">-</div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Allocation')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <BasicNumberCell amount={row.allocation} suffix="%" align="left" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Funding')} align="left" />,
        cell: (row: TableRow) => {
          return row.funding ? (
            <BasicNumberCell
              amount={row.funding}
              prefix="$"
              align="left"
              className={cn(
                row.funding > 0 ? 'text-green-100' : 'text-red-100',
              )}
            />
          ) : (
            <div className="text-slate-500">-</div>
          );
        },
      },
    ];
  }, [t]);

  return {
    dnVaultPositionsColumns,
    dnVaultPositionsData,
    dnVaultPositionsLoading: isLoading,
    dnVaultPositionsError: error,
    handleVaultPositionsRowClick: () => {
      return;
    },
  };
}
