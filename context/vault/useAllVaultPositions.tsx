import { StakingTabs } from '@/app/staking/components/StakingContent/Tabs';
import HypeIcon from '@/components/HypeIcon';
import { hypeAssetCtxAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { useVault } from '@/hooks/use-vault';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React, { useMemo } from 'react';

export interface VaultOrStakeItem {
  name: string;
  address: string;
  type: 'vault' | 'validator' | 'token';
  provider: 'hyperliquid' | 'hyperbeat';
  icon?: React.ReactNode;
  amount: number;
  availableAmount: number;
  amountInUSD: number | undefined;
  lockedUntilTimestamp?: number;
  pnl24h: number | undefined;
  pnlPercentage24h: number | undefined;
  pnlAllTime: number | undefined;
  href: string;
}

export const useAllVaultPositions = () => {
  const hypeAssetCtx = useAtomValue(hypeAssetCtxAtom);

  const t = useTranslations();

  const {
    vault: { vaultList, userVaultEquities, userVaultsDetails },
    stake: { validatorsList, delegatorSummary },
    hyperbeat: { hyperbeatVaultList, isLoading: hyperbeatIsLoading },
  } = useVault();

  const data = useMemo(() => {
    const vaulrOrStakeData: VaultOrStakeItem[] = [];
    const totalUnStakedAmount =
      Number(delegatorSummary.data.undelegated) +
      Number(delegatorSummary.data.totalPendingWithdrawal);

    if (totalUnStakedAmount > 0) {
      const pnl =
        totalUnStakedAmount *
        (Number(hypeAssetCtx?.midPx) - Number(hypeAssetCtx?.prevDayPx));

      vaulrOrStakeData.push({
        name: `HYPE (${t('Stake')})`,
        address: 'hype',
        type: 'token',
        icon: <HypeIcon />,
        provider: 'hyperliquid',
        amount: totalUnStakedAmount,
        availableAmount: Number(delegatorSummary.data.undelegated),
        amountInUSD: hypeAssetCtx?.midPx
          ? totalUnStakedAmount * Number(hypeAssetCtx?.midPx)
          : undefined,
        lockedUntilTimestamp: undefined,
        pnl24h: pnl,
        pnlPercentage24h: undefined,
        pnlAllTime: undefined,
        href: `/staking?tab=${StakingTabs.Validators}`,
      });
    }
    userVaultEquities.forEach((userVaultEquity) => {
      const vault = vaultList.data.find(
        (vault) => vault.summary.vaultAddress === userVaultEquity.vaultAddress,
      );
      const details = userVaultsDetails.data.find(
        (detail) => detail?.vaultAddress === userVaultEquity.vaultAddress,
      );
      const isLocked =
        userVaultEquity.lockedUntilTimestamp &&
        Date.now() < userVaultEquity.lockedUntilTimestamp;
      if (!vault || !details) return;
      vaulrOrStakeData.push({
        name: vault.summary.name,
        address: vault.summary.vaultAddress,
        type: 'vault',
        provider: 'hyperliquid',
        amount: Number(userVaultEquity.equity),
        availableAmount: isLocked ? 0 : Number(userVaultEquity.equity),
        amountInUSD: Number(userVaultEquity.equity),
        lockedUntilTimestamp: userVaultEquity.lockedUntilTimestamp,
        pnl24h: undefined,
        pnlPercentage24h: undefined,
        pnlAllTime:
          details.followerState?.pnl !== undefined
            ? Number(details.followerState?.pnl)
            : undefined,
        href: `/vaults/${vault.summary.vaultAddress}`,
      });
    });
    validatorsList.data
      .filter((i) => Number(i.userStake) > 0)
      .forEach((validator) => {
        const isLocked =
          validator.lockedUntilTimestamp &&
          Date.now() < validator.lockedUntilTimestamp;
        vaulrOrStakeData.push({
          name: validator.name,
          address: validator.validator,
          type: 'validator',
          provider: 'hyperliquid',
          amount: Number(validator.userStake),
          availableAmount: isLocked ? 0 : Number(validator.userStake),
          amountInUSD: hypeAssetCtx?.midPx
            ? Number(validator.userStake) * Number(hypeAssetCtx?.midPx)
            : undefined,
          lockedUntilTimestamp: validator.lockedUntilTimestamp,
          pnl24h: undefined,
          pnlPercentage24h: undefined,
          pnlAllTime: undefined,
          href: `/staking?tab=${StakingTabs.ActivePositions}`,
        });
      });

    hyperbeatVaultList
      .filter((vault) => Number(vault.balance.native) > 0)
      .forEach((vault) => {
        vaulrOrStakeData.push({
          name: vault.vaultInfo.name,
          address: vault.vaultInfo.address,
          type: 'vault',
          provider: 'hyperbeat',
          amount: Number(vault.currentPositions),
          availableAmount: Number(vault.currentPositions),
          amountInUSD: Number(vault.balance.usd),
          lockedUntilTimestamp: undefined,
          pnl24h: undefined,
          pnlPercentage24h: undefined,
          pnlAllTime:
            vault.yieldEarned?.total_yield_usd !== undefined
              ? Number(vault.yieldEarned?.total_yield_usd)
              : undefined,
          href: `/vaults/hyperbeat/${vault.vaultInfo.address}`,
          icon: vault.imageUrl ? (
            <Image
              src={vault.imageUrl}
              alt=""
              width={32}
              height={32}
              className="size-8"
            />
          ) : undefined,
        });
      });
    return vaulrOrStakeData;
  }, [
    delegatorSummary.data.undelegated,
    delegatorSummary.data.totalPendingWithdrawal,
    userVaultEquities,
    validatorsList.data,
    hyperbeatVaultList,
    hypeAssetCtx?.midPx,
    hypeAssetCtx?.prevDayPx,
    t,
    vaultList.data,
    userVaultsDetails.data,
  ]);

  const isLoading = useMemo(() => {
    return vaultList.isLoading || hyperbeatIsLoading;
  }, [vaultList, hyperbeatIsLoading]);

  return useMemo(
    () => ({
      data,
      isLoading,
    }),
    [data, isLoading],
  );
};
