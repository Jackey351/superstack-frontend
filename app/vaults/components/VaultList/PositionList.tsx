import { cn } from '@/lib/utils';
import React, { FC, useMemo } from 'react';
import { useBaseVaultsData } from '../../hooks/useBaseVaultsData';
import { useVault } from '@/hooks/use-vault';
import VaultBaseCard from '../VaultBaseCard';
import { VaultActionsType } from '../VaultActions/context/types';
import { useTranslations } from 'next-intl';
import VaultListError from './VaultListError';
import { BaseVaultsData } from '../../hooks/useBaseVaultsData';
import { useHyperbeatData } from '../../hooks/useBaseVaultsData/useHyperbeatData';
import { useLighterData } from '../../hooks/useBaseVaultsData/useLighterData';

const PositionList: FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations();
  const { hyperliquidStakingAndHLPData } = useBaseVaultsData();
  const hyperbeatData = useHyperbeatData();
  const lighterData = useLighterData();
  const {
    vault: { userVaultList, nonHlpVaultEquities },
  } = useVault();

  const data = useMemo(() => {
    const data: Array<BaseVaultsData> = [
      ...hyperliquidStakingAndHLPData,
      ...lighterData.lighterProtocol.data,
      ...nonHlpVaultEquities
        .filter((equity) => Number(equity.equity) > 0)
        .map((equity) => {
          const vault = userVaultList.find(
            (vault) => vault.summary.vaultAddress === equity.vaultAddress,
          );
          const positionInUSD = Number(equity.equity);
          const item: BaseVaultsData = {
            name: vault?.summary.name ?? '',
            description: vault?.description ?? '',
            href: vault?.summary.vaultAddress
              ? `/vaults/${vault?.summary.vaultAddress}`
              : undefined,
            actions: [
              {
                type: VaultActionsType.Withdraw,
                arrow: 'up',
                visible: Number(equity.equity) > 0,
                initialVaultAddress: equity.vaultAddress,
              },
              {
                type: VaultActionsType.Deposit,
                arrow: 'down',
                visible: true,
                initialVaultAddress: equity.vaultAddress,
              },
            ],
            stats: [
              {
                label: t('APR'),
                value: Number(vault?.apr ?? 0) * 100,
                suffix: '%',
                colored: true,
                showSign: true,
              },
              {
                label: t('TVL'),
                value: vault?.summary.tvl ?? 0,
                prefix: '$',
                noAbbreviationBelow: 10000000000000000000,
              },
              {
                label: t('Position'),
                value: positionInUSD,
                prefix: '$',
                noAbbreviationBelow: 10000000000000000000,
              },
            ],
            positionInUSD,
          };
          return item;
        }),
      ...hyperbeatData,
    ];
    return data.filter((i) => i.positionInUSD > 0);
  }, [
    hyperliquidStakingAndHLPData,
    lighterData.lighterProtocol,
    nonHlpVaultEquities,
    hyperbeatData,
    userVaultList,
    t,
  ]);

  if (data.length === 0) {
    return <VaultListError error={t('No active positions')} />;
  }

  return (
    <div
      className={cn(
        'grid w-full gap-5',
        'pt-5',
        'grid-cols-1 md:grid-cols-3',
        className,
      )}
    >
      {data.map((item, index) => (
        <VaultBaseCard key={index} {...item} className="h-[148px]" />
      ))}
    </div>
  );
};

export default PositionList;
