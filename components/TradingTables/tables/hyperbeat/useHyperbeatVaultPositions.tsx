import { HyperbeatVaultPositionDetailed } from '@/api/hyperbeat';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';

type TableRow = HyperbeatVaultPositionDetailed;

export function useHyperbeatVaultPositions() {
  const t = useTranslations();

  const vaultPositionsColumns = useMemo(() => {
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
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: TableRow) => {
          return <BasicNumberCell amount={row.value} prefix="$" align="left" />;
        },
      },
      {
        header: <BasicTextHeader title={t('Portion')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <BasicNumberCell amount={row.allocation} suffix="%" align="left" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Provider')} align="left" />,
        cell: (row: TableRow) => {
          return (
            <BasicTextCell
              text={row.protocol}
              align="left"
              className="font-sans text-sm"
            />
          );
        },
      },
    ];
  }, [t]);

  return {
    vaultPositionsColumns,
    handleVaultPositionsRowClick: () => {
      return;
    },
  };
}
