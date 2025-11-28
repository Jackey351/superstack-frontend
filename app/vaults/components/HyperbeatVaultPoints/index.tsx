import React, { FC, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { BasicTextHeader } from '@/components/TradingTables/cells/BasicText';
import { BasicNumberCell } from '@/components/TradingTables/cells/BasicNumber';
import { TradingTableInnerVirtualList } from '@/components/TradingTables/components/TradingTableInnerVirtualList';
import { HyperbeatVaultPointsResponse } from '@/api/hyperbeat';
import { useVault } from '@/hooks/use-vault';

const HyperbeatVaultPoints: FC<{
  className?: string;
}> = ({ className }) => {
  const {
    hyperbeat: { vaultPointsData },
  } = useVault();
  const t = useTranslations();

  const columns = useMemo(() => {
    return [
      {
        header: <BasicTextHeader title={t('Provider')} align="left" />,
        cell: (row: HyperbeatVaultPointsResponse['data']['points'][number]) => {
          return (
            <div className="flex h-full items-center">
              <span className="font-sans text-sm">{row.provider}</span>
            </div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (row: HyperbeatVaultPointsResponse['data']['points'][number]) => {
          return <BasicNumberCell amount={row.total_value} align="left" />;
        },
      },
    ];
  }, [t]);

  return (
    <div
      className={cn(
        'flex w-full flex-1 flex-col gap-2 overflow-hidden',
        'border-white-100 bg-white-100-gradient rounded-lg border',
        className,
      )}
    >
      <TradingTableInnerVirtualList
        loading={vaultPointsData.isLoading}
        error={null}
        data={vaultPointsData.data ?? []}
        columns={columns}
      />
    </div>
  );
};

export default HyperbeatVaultPoints;
