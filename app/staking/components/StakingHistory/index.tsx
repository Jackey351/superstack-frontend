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
import { BasicNumberCell } from '@/components/TradingTables/cells/BasicNumber';
import {
  StakingHistory as StakingHistoryType,
  useStakingHistory,
} from './useStakingHistory';

const StakingHistory: FC<{
  className?: string;
}> = ({ className }) => {
  const t = useTranslations();
  const stakingHistory = useStakingHistory();

  const columns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Date')} />,
        cell: (row: StakingHistoryType) => {
          return (
            <DateTimeCell
              unixTimestamp={row.unixTimestamp}
              className="flex h-full items-center"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: StakingHistoryType) => {
          return (
            <BasicTextCell
              text={row.type}
              align="left"
              className="font-sans text-sm"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Validator')} align="left" />,
        cell: (row: StakingHistoryType) => {
          return (
            <BasicTextCell
              text={row.validator}
              align="left"
              className="font-sans text-sm"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (row: StakingHistoryType) => {
          return (
            <BasicNumberCell amount={row.amount} suffix=" HYPE" align="left" />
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
        data={stakingHistory}
        columns={columns}
      />
    </div>
  );
};

export default StakingHistory;
