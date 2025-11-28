import { VaultItem } from '@/api/vaults';
import { useTranslations } from 'next-intl';
import React, { FC, memo } from 'react';
import { VaultActionsType } from '../VaultActions/context/types';
import { useVault } from '@/hooks/use-vault';
import VaultBaseCard from '../VaultBaseCard';
import { useActiveWallet } from '@/context/wallet';

const VaultCard: FC<{
  data: VaultItem & { description?: string };
  className?: string;
}> = ({ data, className }) => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const {
    vault: { userVaultEquities },
  } = useVault();

  return (
    <VaultBaseCard
      className={className}
      name={data.summary.name}
      description={data.description}
      href={`/vaults/${data.summary.vaultAddress}`}
      actions={[
        {
          type: VaultActionsType.Deposit,
          arrow: 'down',
          visible: !!wallet?.isHyperliquidMainEthereumAddress,
          initialVaultAddress: data.summary.vaultAddress,
        },
        {
          type: VaultActionsType.Withdraw,
          arrow: 'up',
          visible:
            Number(
              userVaultEquities.find(
                (vault) => vault.vaultAddress === data.summary.vaultAddress,
              )?.equity ?? 0,
            ) > 0 && !!wallet?.isHyperliquidMainEthereumAddress,
          initialVaultAddress: data.summary.vaultAddress,
        },
      ]}
      stats={[
        {
          label: t('APR'),
          value: Number(data.apr) * 100,
          suffix: '%',
          colored: true,
          showSign: true,
        },
        {
          label: t('TVL'),
          value: data.summary.tvl,
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
        {
          label: t('Position'),
          value:
            userVaultEquities.find(
              (vault) => vault.vaultAddress === data.summary.vaultAddress,
            )?.equity ?? 0,
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
      ]}
    />
  );
};

export default memo(VaultCard);
