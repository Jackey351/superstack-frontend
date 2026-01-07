import React, { FC, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  BasicTextCell,
  BasicTextHeader,
} from '@/components/TradingTables/cells/BasicText';
import { BasicNumberCell } from '@/components/TradingTables/cells/BasicNumber';
import { TradingTableInnerVirtualList } from '@/components/TradingTables/components/TradingTableInnerVirtualList';
import Link from 'next/link';
import {
  useVaultAndStakingHistory,
  VaultOrStakingHistoryData,
} from './useVaultAndStakingHistory';

const VaultHistory: FC<{
  className?: string;
}> = ({ className }) => {
  const t = useTranslations();
  const { vaultOrStakingHistoryData } = useVaultAndStakingHistory();
  console.log('vaultOrStakingHistoryData: ', vaultOrStakingHistoryData);

  const columns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Date')} />,
        cell: (row: VaultOrStakingHistoryData) => {
          return (
            <DateTimeCell
              unixTimestamp={row.time}
              className="flex h-full items-center"
            />
          );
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
              text={row.vaultOrValidatorName}
              align="left"
              className={cn(
                'font-sans text-sm!',
                row.vaultOrValidatorName === '-' ? 'text-slate-500' : '',
              )}
            />
          );
          if (row.href) {
            return (
              <Link
                href={row.href}
                className="flex h-full cursor-pointer items-center"
              >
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

  return (
    <div
      className={cn(
        'flex w-full flex-1 flex-col gap-2 overflow-hidden',
        'border-white-100 bg-card-gradient rounded-xl border',
        className,
      )}
    >
      <TradingTableInnerVirtualList
        loading={false}
        error={null}
        data={vaultOrStakingHistoryData}
        columns={columns}
      />
    </div>
  );
};

export default VaultHistory;
