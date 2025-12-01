import { useVault } from '@/hooks/use-vault';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BaseVaultsData } from '.';

const description: Record<string, string> = {
  '281474976710654':
    'LLP is a community-owned and protocol-run pool that provides liquidity to Lighter, runs market making strategies, and handles liquidations.',
  '281474976680784':
    'XLP is a community-owned and protocol-run pool that provides liquidity to Lighter on experimental markets, runs market making strategies, and handles liquidations.',
};

export function useLighterData() {
  const t = useTranslations();
  const {
    lighter: { lighterProtocol, lighterUser },
  } = useVault();

  const lighterProtocolData = useMemo<BaseVaultsData[]>(() => {
    return lighterProtocol.map((vault) => {
      const item: BaseVaultsData = {
        imageUrl: '/lighter.svg',
        name: vault.name,
        description: description[vault.account_index],
        href: `/vaults/lighter/${vault.account_index}`,
        actions: [],
        stats: [
          {
            label: t('APR'),
            value: vault.annual_percentage_yield,
            suffix: '%',
            colored: true,
            showSign: true,
            noAbbreviationBelow: 10000000000000000000,
          },
          {
            label: t('TVL'),
            value: vault.total_asset_value,
            prefix: '$',
            noAbbreviationBelow: 10000000000000000000,
          },
          {
            label: t('Position'),
            value: 0,
            prefix: '$',
            noAbbreviationBelow: 10000000000000000000,
          },
        ],
        positionInUSD: 0,
      };
      return item;
    });
  }, [lighterProtocol, t]);

  // const lighterUserData = useMemo<BaseVaultsData[]>(() => {
  //   return lighterUser.map((vault) => {
  //     const item: BaseVaultsData = {
  //       imageUrl: '/lighter.svg',
  //       name: vault.name,
  //       description: '',
  //       href: `/vaults/lighter/${vault.account_index}`,
  //       actions: [],
  //       stats: [
  //         {
  //           label: t('APR'),
  //           value: vault.annual_percentage_yield,
  //           suffix: '%',
  //           colored: true,
  //           showSign: true,
  //           noAbbreviationBelow: 10000000000000000000,
  //         },
  //         {
  //           label: t('TVL'),
  //           value: vault.total_asset_value,
  //           prefix: '$',
  //           noAbbreviationBelow: 10000000000000000000,
  //         },
  //         {
  //           label: t('Position'),
  //           value: 0,
  //           prefix: '$',
  //           noAbbreviationBelow: 10000000000000000000,
  //         },
  //       ],
  //       positionInUSD: 0,
  //     };
  //     return item;
  //   });
  // }, [lighterUser, t]);

  const lighterUserVaultsData = useMemo<BaseVaultsData>(() => {
    return {
      imageUrl: '/lighter.svg',
      name: 'Lighter Users Vaults',
      description: 'Navigate markets with clarity, discipline, and conviction',
      href: `/vaults/lighter/users`,
      actions: [],
      stats: [
        {
          label: t('TVL'),
          value: lighterUser.reduce(
            (r, b) => r + Number(b.total_asset_value),
            0,
          ),
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
        {
          label: t('Position'),
          value: 0,
          prefix: '$',
          noAbbreviationBelow: 10000000000000000000,
        },
      ],
      positionInUSD: 0,
    };
  }, [t]);

  return {
    lighterProtocol: lighterProtocolData,
    lighterUser: lighterUserVaultsData,
  };
}
