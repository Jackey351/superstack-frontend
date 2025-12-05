import DisplayNumber from '@/components/DisplayNumber';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { useVault } from '@/hooks/use-vault';
import { cn } from '@/lib/utils';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

const useHyperliquidStats = (isRootPage?: boolean) => {
  const t = useTranslations();
  const {
    vault: { userVaultEquities, userVaultsDetails, vaultList },
    stake: { delegatorRewards, delegatorSummary },
    hyperbeat: { hyperbeatVaultList },
  } = useVault();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();

  const tvl = useMemo(() => {
    return vaultList.data.reduce(
      (acc, vault) => acc + Number(vault.summary.tvl),
      0,
    );
  }, [vaultList.data]);

  const totalStakeReward = useMemo(
    () =>
      BigNumber(
        delegatorRewards.reduce(
          (acc, reward) => acc + Number(reward.totalAmount ?? 0),
          0,
        ),
      )
        .decimalPlaces(hypeWeiDecimals)
        .toNumber(),
    [delegatorRewards, hypeWeiDecimals],
  );

  const myPosition = useMemo(() => {
    return (
      userVaultEquities.reduce(
        (acc, vault) => acc + Number(vault.equity ?? 0),
        0,
      ) +
      Number(delegatorSummary.data.delegated ?? 0) * Number(hypeToUsdc) +
      hyperbeatVaultList.reduce(
        (acc, vault) => acc + Number(vault.balance.usd ?? 0),
        0,
      )
    );
  }, [
    delegatorSummary.data.delegated,
    hypeToUsdc,
    hyperbeatVaultList,
    userVaultEquities,
  ]);

  const totalPnL = useMemo(() => {
    return (
      userVaultsDetails.data.reduce((acc, vault) => {
        return acc + Number(vault?.followerState?.pnl ?? 0);
      }, 0) +
      totalStakeReward * Number(hypeToUsdc) +
      hyperbeatVaultList.reduce(
        (acc, vault) => acc + Number(vault.yieldEarned?.total_yield_usd ?? 0),
        0,
      )
    );
  }, [
    totalStakeReward,
    hypeToUsdc,
    hyperbeatVaultList,
    userVaultsDetails.data,
  ]);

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
        value: tvl,
        colored: false,
        showSign: false,
        isLoading: userVaultsDetails.isLoading,
      });
    }
    return stats;
  }, [isRootPage, myPosition, t, totalPnL, tvl, userVaultsDetails.isLoading]);

  return stats;
};

const useLighterStats = (isRootPage?: boolean) => {
  const t = useTranslations();
  const {
    lighter: { lighterUser },
  } = useVault();

  const stats = useMemo(() => {
    const stats = [
      {
        title: t('My Position'),
        value: 0,
        colored: false,
        showSign: false,
        isLoading: false,
      },
      {
        title: t('Total PnL'),
        value: 0,
        colored: true,
        showSign: true,
        isLoading: false,
      },
    ];
    if (!isRootPage) {
      stats.unshift({
        title: t('TVL'),
        value: lighterUser.data.reduce(
          (acc, vault) => acc + Number(vault.total_asset_value),
          0,
        ),
        colored: false,
        showSign: false,
        isLoading: lighterUser.isLoading,
      });
    }
    return stats;
  }, [isRootPage, t, lighterUser]);

  return stats;
};

const AccountSummary = ({
  className,
  isRootPage,
  isLighter = false,
}: {
  className?: string;
  isRootPage?: boolean;
  isLighter?: boolean;
}) => {
  const hyperliquidStats = useHyperliquidStats(isRootPage);
  const lighterStats = useLighterStats(isRootPage);

  const stats = useMemo(() => {
    return isLighter ? lighterStats : hyperliquidStats;
  }, [isLighter, lighterStats, hyperliquidStats]);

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
