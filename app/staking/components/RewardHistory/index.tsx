import { TradingTableInnerVirtualList } from '@/components/TradingTables/components/TradingTableInnerVirtualList';
import React, { FC, useMemo } from 'react';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  BasicTextCell,
  BasicTextHeader,
} from '@/components/TradingTables/cells/BasicText';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { useVault } from '@/hooks/use-vault';
import { BasicNumberCell } from '@/components/TradingTables/cells/BasicNumber';
import { DelegatorRewardsResponse } from '@nktkas/hyperliquid';

const RewardHistory: FC<{
  className?: string;
}> = ({ className }) => {
  const t = useTranslations();
  const {
    stake: { delegatorRewards },
  } = useVault();

  const columns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Date')} />,
        cell: (row: DelegatorRewardsResponse[number]) => {
          return (
            <DateTimeCell
              unixTimestamp={row.time / 1000}
              className="flex h-full items-center"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Source')} align="left" />,
        cell: (row: DelegatorRewardsResponse[number]) => {
          return (
            <BasicTextCell
              text={row.source}
              align="left"
              className="font-sans text-sm! capitalize"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (row: DelegatorRewardsResponse[number]) => {
          return (
            <BasicNumberCell
              amount={row.totalAmount}
              suffix=" HYPE"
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
        'border-white-100 bg-card-gradient rounded-lg border',
        className,
      )}
    >
      <TradingTableInnerVirtualList
        loading={false}
        error={null}
        data={delegatorRewards}
        columns={columns}
      />
    </div>
  );
};

export default RewardHistory;
