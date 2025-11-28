import { useVault } from '@/hooks/use-vault';
import { BaseVaultsData } from '.';
import { useMemo } from 'react';
import { VaultActionsType } from '../../components/VaultActions/context/types';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';

export function useHyperbeatData() {
  const t = useTranslations();
  const {
    hyperbeat: { hyperbeatVaultList },
  } = useVault();

  const hyperbeatVaultData = useMemo<BaseVaultsData[]>(() => {
    return hyperbeatVaultList.map((vault) => {
      const item: BaseVaultsData = {
        imageUrl: vault.imageUrl,
        name: vault.vaultInfo.name,
        description: vault.vaultInfo.description,
        href: `/vaults/hyperbeat/${vault.vaultInfo.address}`,
        actions: [
          {
            type: VaultActionsType.HyperbeatWithdraw,
            arrow: 'up',
            visible: BigNumber(vault.balance.native).isGreaterThan(0),
            initialVaultAddress: vault.vaultInfo.address,
          },
          {
            type: VaultActionsType.HyperbeatDeposit,
            arrow: 'down',
            visible: true,
            initialVaultAddress: vault.vaultInfo.address,
          },
        ],
        stats: [
          {
            label: t('APR'),
            value: vault.apyInPercentage,
            suffix: '%',
            colored: true,
            showSign: true,
            noAbbreviationBelow: 10000000000000000000,
          },
          {
            label: t('TVL'),
            value: vault.tvl,
            prefix: '$',
            noAbbreviationBelow: 10000000000000000000,
          },
          {
            label: t('Position'),
            value: vault.balance.usd,
            prefix: '$',
            noAbbreviationBelow: 10000000000000000000,
          },
        ],
        positionInUSD: Number(vault.balance.usd),
      };
      return item;
    });
  }, [hyperbeatVaultList, t]);

  return hyperbeatVaultData;
}
