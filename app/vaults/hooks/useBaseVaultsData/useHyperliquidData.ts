import { useVault } from '@/hooks/use-vault';
import { useTranslations } from 'next-intl';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { HLP_VAULT_ADDRESS } from '@/constants';
import { useMemo } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { VaultActionsType } from '../../components/VaultActions/context/types';
import { BaseVaultsData } from '.';
import HyperliquidIcon from '@/public/hyperliquid.webp';

export function useHyperliquidData() {
  const t = useTranslations();
  const {
    stake: { validatorsList },
    vault: { hlpVault, hlpVaultEquity, nonHlpVaultEquities, userVaultList },
  } = useVault();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();
  const { wallet } = useActiveWallet();

  const hyperliquidStakingAndHLPData = useMemo<BaseVaultsData[]>(() => {
    const hyperliquidStakingPositionInUSD =
      validatorsList.data.reduce(
        (acc, validator) => acc + Number(validator.userStake),
        0,
      ) * Number(hypeToUsdc);
    const hlpPositionInUSD = Number(hlpVaultEquity?.equity ?? 0);
    const data: Array<BaseVaultsData> = [
      {
        imageUrl: HyperliquidIcon.src,
        name: t('Hyperliquid Staking'),
        description:
          'The Hyperliquid L1 is a proof-of-stake blockchain where stakers delegate the native token HYPE to validators to earn staking rewards. Stakers only receive rewards when the validator successfully participates in consensus, so stakers should only delegate to reputable and trusted validators.',
        href: '/staking',
        actions: [
          {
            type: VaultActionsType.Unstake,
            arrow: 'up',
            visible:
              validatorsList.data.reduce(
                (acc, validator) => acc + Number(validator.userStake),
                0,
              ) > 0 && !!wallet?.isHyperliquidMainEthereumAddress,
          },
          {
            type: VaultActionsType.Stake,
            arrow: 'down',
            visible: !!wallet?.isHyperliquidMainEthereumAddress,
          },
        ],
        stats: [
          {
            label: t('TVL'),
            value:
              validatorsList.data.reduce(
                (acc, validator) =>
                  acc + Number(validator.stake) / 10 ** hypeWeiDecimals,
                0,
              ) * Number(hypeToUsdc),
            noAbbreviationBelow: 10000000000000000000,
            prefix: '$',
          },
          {
            label: t('Position'),
            value: hyperliquidStakingPositionInUSD,
            noAbbreviationBelow: 10000000000000000000,
            prefix: '$',
          },
        ],
        positionInUSD: hyperliquidStakingPositionInUSD,
      },
      {
        imageUrl: HyperliquidIcon.src,
        name: 'Hyperliquidity Provider (HLP)',
        description:
          'This community-owned vault provides liquidity to Hyperliquid through multiple market making strategies, performs liquidations, and accrues platform fees.',
        href: `/vaults/${HLP_VAULT_ADDRESS}`,
        actions: [
          {
            type: VaultActionsType.Withdraw,
            arrow: 'up',
            initialVaultAddress: HLP_VAULT_ADDRESS,
            visible:
              Number(hlpVaultEquity?.equity ?? 0) > 0 &&
              !!wallet?.isHyperliquidMainEthereumAddress,
          },
          {
            type: VaultActionsType.Deposit,
            initialVaultAddress: HLP_VAULT_ADDRESS,
            arrow: 'down',
            visible: !!wallet?.isHyperliquidMainEthereumAddress,
          },
        ],
        stats: [
          {
            label: t('APR'),
            value: Number(hlpVault?.apr ?? 0) * 100,
            suffix: '%',
            colored: true,
            showSign: true,
          },
          {
            label: t('TVL'),
            value: hlpVault?.summary.tvl ?? 0,
            prefix: '$',
            noAbbreviationBelow: 10000000000000000000,
          },
          {
            label: t('Position'),
            value: hlpPositionInUSD,
            prefix: '$',
            noAbbreviationBelow: 10000000000000000000,
          },
        ],
        positionInUSD: hlpPositionInUSD,
      },
    ];
    return data;
  }, [
    hlpVault?.apr,
    hlpVault?.summary.tvl,
    hlpVaultEquity?.equity,
    hypeToUsdc,
    hypeWeiDecimals,
    t,
    validatorsList.data,
    wallet,
  ]);
  const hyperliquidUserVaultsData = useMemo<BaseVaultsData>(() => {
    const userVaultsPositionInUSD = nonHlpVaultEquities.reduce(
      (acc, vault) => acc + Number(vault.equity),
      0,
    );
    return {
      imageUrl: HyperliquidIcon.src,
      name: t('Hyperliquid Users Vaults'),
      description: 'Navigate markets with clarity, discipline, and conviction',
      href: `/vaults/users`,
      actions: [
        {
          type: VaultActionsType.Withdraw,
          arrow: 'up',
          visible:
            nonHlpVaultEquities.some((vault) => Number(vault.equity) > 0) &&
            !!wallet?.isHyperliquidMainEthereumAddress,
          initialVaultAddress: nonHlpVaultEquities.find(
            (vault) => Number(vault.equity) > 0,
          )?.vaultAddress,
        },
        {
          type: VaultActionsType.Deposit,
          arrow: 'down',
          visible: !!wallet?.isHyperliquidMainEthereumAddress,
          initialVaultAddress: userVaultList?.toSorted(
            (a, b) => Number(b.summary.tvl) - Number(a.summary.tvl),
          )?.[0]?.summary?.vaultAddress,
        },
      ],
      stats: [
        {
          label: t('TVL'),
          value: userVaultList.reduce(
            (acc, vault) => acc + Number(vault.summary.tvl),
            0,
          ),
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
        {
          label: t('Position'),
          value: userVaultsPositionInUSD,
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
      ],
      positionInUSD: userVaultsPositionInUSD,
    };
  }, [
    nonHlpVaultEquities,
    t,
    wallet?.isHyperliquidMainEthereumAddress,
    userVaultList,
  ]);

  return {
    hyperliquidStakingAndHLPData,
    hyperliquidUserVaultsData,
  };
}
