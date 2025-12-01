import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';
import { useVault } from '@/hooks/use-vault';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import BigNumber from 'bignumber.js';
import { useCoinPrice } from '@/hooks/use-coin-price';

const AccountSummary = ({
  className,
  isRootPage,
  // isLighter = false,
}: {
  className?: string;
  isRootPage?: boolean;
  isLighter?: boolean;
}) => {
  const t = useTranslations();
  const {
    vault: { userVaultEquities, userVaultsDetails, vaultList },
    stake: { delegatorRewards, delegatorSummary },
    hyperbeat: { hyperbeatVaultList },
  } = useVault();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();

  const totalStakeReward = BigNumber(
    delegatorRewards.reduce(
      (acc, reward) => acc + Number(reward.totalAmount ?? 0),
      0,
    ),
  )
    .decimalPlaces(hypeWeiDecimals)
    .toNumber();
  const myPosition =
    userVaultEquities.reduce(
      (acc, vault) => acc + Number(vault.equity ?? 0),
      0,
    ) +
    Number(delegatorSummary.data.delegated ?? 0) * Number(hypeToUsdc) +
    hyperbeatVaultList.reduce(
      (acc, vault) => acc + Number(vault.balance.usd ?? 0),
      0,
    );
  const totalPnL =
    userVaultsDetails.data.reduce((acc, vault) => {
      return acc + Number(vault?.followerState?.pnl ?? 0);
    }, 0) +
    totalStakeReward * Number(hypeToUsdc) +
    hyperbeatVaultList.reduce(
      (acc, vault) => acc + Number(vault.yieldEarned?.total_yield_usd ?? 0),
      0,
    );

  const stats = useMemo(() => {
    const stats = [
      {
        title: t('My Position'),
        value: myPosition,
        colored: false,
        showSign: false,
        isLoading: userVaultsDetails.isLoading,
      },
      {
        title: t('Total PnL'),
        value: totalPnL,
        colored: true,
        showSign: true,
        isLoading: userVaultsDetails.isLoading,
      },
    ];
    if (!isRootPage) {
      stats.unshift({
        title: t('TVL'),
        value: vaultList.data.reduce(
          (acc, vault) => acc + Number(vault.summary.tvl),
          0,
        ),
        colored: false,
        showSign: false,
        isLoading: userVaultsDetails.isLoading,
      });
    }
    return stats;
  }, [
    isRootPage,
    myPosition,
    t,
    totalPnL,
    userVaultsDetails.isLoading,
    vaultList.data,
  ]);

  return (
    <div className="mt-4 mb-8 flex flex-col gap-4 md:flex-row">
      {stats.map((item) => (
        <div
          key={item.title}
          className={cn(
            'flex min-w-[320px] flex-col gap-1 px-4 py-3',
            className,
            'border-white-100 bg-card-gradient rounded-lg border',
          )}
        >
          <span className="text-sm text-slate-500">{item.title}</span>
          {item.isLoading ? (
            <DefaultSkeleton className="h-7" />
          ) : (
            <DisplayNumber
              amount={item.value}
              output="currency"
              prefix="$"
              className={cn('text-xl', {
                'text-slate-500': Number(item.value) === 0,
              })}
              colored={item.colored}
              showSign={item.showSign}
              noAbbreviationBelow={10000000000000000000}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default AccountSummary;
