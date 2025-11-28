import { useTranslations } from 'next-intl';
import React, { FC } from 'react';
import { ValidatorItem } from '../../../../context/vault/hyperliquid/getValidatorList';
import { VaultActionsType } from '@/app/vaults/components/VaultActions/context/types';
import VaultBaseCard from '@/app/vaults/components/VaultBaseCard';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { useActiveWallet } from '@/context/wallet';

const StakingCard: FC<{
  data: ValidatorItem;
  className?: string;
}> = ({ data, className }) => {
  const t = useTranslations();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();
  const { wallet } = useActiveWallet();

  return (
    <VaultBaseCard
      name={data.name}
      description={data.description}
      className={className}
      cardClickAction={{
        type: VaultActionsType.Stake,
      }}
      actions={[
        {
          type: VaultActionsType.Unstake,
          arrow: 'up',
          visible:
            Number(data.userStake) > 0 &&
            !!wallet?.isHyperliquidMainEthereumAddress,
          initialValidatorAddress: data.validator,
        },
        {
          type: VaultActionsType.Stake,
          arrow: 'down',
          visible: !!wallet?.isHyperliquidMainEthereumAddress,
          initialValidatorAddress: data.validator,
        },
      ]}
      stats={[
        {
          label: t('Position'),
          value: Number(data.userStake) * Number(hypeToUsdc),
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
        {
          label: t('Estimated APR'),
          value: Number(data.apr) * 100,
          suffix: '%',
          colored: true,
          showSign: true,
        },
        {
          label: t('Total Staked'),
          value:
            (Number(data.stake) / 10 ** hypeWeiDecimals) * Number(hypeToUsdc),
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
        {
          label: t('Uptime'),
          value: Number(data.uptime) * 100,
          suffix: '%',
        },
        {
          label: t('Commission'),
          value: Number(data.commission) * 100,
          suffix: '%',
        },
      ]}
    />
  );
};

export default StakingCard;
