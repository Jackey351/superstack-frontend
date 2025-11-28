import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import {
  useVaultAndStakingHistory,
  VaultOrStakingHistoryData,
} from '@/app/vaults/components/VaultHistory/useVaultAndStakingHistory';
import Link from 'next/link';

export function useVaultHistoryTable() {
  const t = useTranslations();
  const { vaultOrStakingHistoryData } = useVaultAndStakingHistory();

  const vaultHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Date')} />,
        cell: (row: VaultOrStakingHistoryData) => {
          return <DateTimeCell unixTimestamp={row.time} />;
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: VaultOrStakingHistoryData) => {
          return (
            <BasicTextCell
              text={row.type}
              align="left"
              className="font-sans text-sm!"
            />
          );
        },
      },
      {
        header: (
          <BasicTextHeader
            title={`${t('Vault')}/${t('Validator')}`}
            align="left"
          />
        ),
        cell: (row: VaultOrStakingHistoryData) => {
          const content = (
            <BasicTextCell
              text={row.vaultOrValidatorName ?? '-'}
              align="left"
              className="font-sans text-sm!"
            />
          );
          if (row.href) {
            return (
              <Link href={row.href} className="flex items-center">
                {content}
              </Link>
            );
          }
          return content;
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (row: VaultOrStakingHistoryData) => {
          return (
            <BasicNumberCell
              amount={row.amount}
              prefix={row.prefix}
              suffix={row.suffix}
              align="left"
            />
          );
        },
      },
    ];
  }, [t]);

  return {
    vaultHistoryColumns,
    vaultHistoryData: vaultOrStakingHistoryData,
    vaultHistoryLoading: false,
    vaultHistoryError: null,
    handleVaultHistoryRowClick: () => {},
  };
}
