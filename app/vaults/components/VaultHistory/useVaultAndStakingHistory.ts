import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useStakingHistory } from '@/app/staking/components/StakingHistory/useStakingHistory';
import { useActiveWallet } from '@/context/wallet';
import { hyperliquidService } from '@/services/hyperliquid';
import { useVault } from '@/hooks/use-vault';
import { useTranslations } from 'next-intl';
import { StakingTabs } from '@/app/staking/components/StakingContent/Tabs';
import { fetchVaultDepositWithdrawActivity } from '@/api/activity';

export interface VaultOrStakingHistoryData {
  type: string;
  time: number;
  amount: string | number;
  vaultOrValidatorName: string;
  vaultOrValidatorAddress: string;
  prefix?: string;
  suffix?: string;
  href?: string;
}

export function useVaultAndStakingHistory() {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const {
    vault: { vaultList },
  } = useVault();
  const stakingHistory = useStakingHistory();
  const [vaultOrStakingHistoryData, setVaultOrStakingHistoryData] = useState<
    VaultOrStakingHistoryData[]
  >([]);
  const { data: vaultHistoryRes } = useQuery({
    queryKey: [
      'user-non-funding-ledger',
      {
        user: (wallet?.ethereumMainAddress ?? '') as `0x${string}`,
        startTime: 0,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.getUserNonFundingLedger(params),
    enabled: !!wallet?.ethereumMainAddress,
  });
  const { data: hyperbeatVaultHistoryRes } = useQuery({
    queryKey: [
      'hyperbeat-all-vault-deposit-withdraw-activity',
      {
        wallet_address: wallet?.ethereumAddress as `0x${string}`,
        limit: 500,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchVaultDepositWithdrawActivity(params),
    enabled: !!wallet?.ethereumAddress,
  });

  useEffect(() => {
    setVaultOrStakingHistoryData(() => {
      const newData: VaultOrStakingHistoryData[] = [];
      vaultHistoryRes?.forEach((item) => {
        switch (item.delta.type) {
          case 'vaultCreate': {
            const update = item.delta;
            const vault = vaultList.data.find(
              (vault) => vault.summary.vaultAddress === update.vault,
            );
            newData.push({
              type: t('Create'),
              time: item.time / 1000,
              prefix: '$',
              amount: Number(update.usdc),
              vaultOrValidatorAddress: update.vault,
              vaultOrValidatorName: vault?.summary.name ?? '—',
              href: `/vaults/${update.vault}`,
            });
            break;
          }
          case 'vaultDeposit': {
            const update = item.delta;
            const vault = vaultList.data.find(
              (vault) => vault.summary.vaultAddress === update.vault,
            );
            newData.push({
              type: t('Deposit'),
              time: item.time / 1000,
              amount: update.usdc,
              vaultOrValidatorAddress: update.vault,
              vaultOrValidatorName: vault?.summary.name ?? '—',
              prefix: '$',
              href: vault ? `/vaults/${update.vault}` : undefined,
            });
            break;
          }
          case 'vaultWithdraw': {
            const update = item.delta;
            const vault = vaultList.data.find(
              (vault) => vault.summary.vaultAddress === update.vault,
            );
            newData.push({
              type: t('Withdraw'),
              time: item.time / 1000,
              amount:
                -Number(update.netWithdrawnUsd) - Number(update.commission),
              vaultOrValidatorAddress: update.vault,
              vaultOrValidatorName: vault?.summary.name ?? '—',
              prefix: '$',
              href: vault ? `/vaults/${update.vault}` : undefined,
            });
            break;
          }
        }
      });
      stakingHistory.forEach((item) => {
        newData.push({
          type: item.type,
          time: item.unixTimestamp,
          amount: item.amount,
          vaultOrValidatorAddress: '',
          vaultOrValidatorName: item.validator,
          suffix: ' HYPE',
          href: `/staking?tab=${StakingTabs.ActivePositions}`,
        });
      });
      hyperbeatVaultHistoryRes?.data?.forEach((item) => {
        newData.push({
          type:
            item.activity_type === 'vault_deposit'
              ? t('Deposit')
              : t('Withdraw'),
          time: item.timestamp,
          amount: item.token_ui_amount ?? 0,
          vaultOrValidatorAddress: item.metadata?.vault ?? '',
          vaultOrValidatorName: item.metadata?.vault_name ?? '—',
          suffix: ' ' + item.token_symbol,
          href: `/vaults/hyperbeat/${item.metadata?.vault}`,
        });
      });
      return newData.toSorted((a, b) => b.time - a.time);
    });
  }, [
    hyperbeatVaultHistoryRes?.data,
    stakingHistory,
    t,
    vaultHistoryRes,
    vaultList.data,
  ]);

  return {
    vaultOrStakingHistoryData,
  };
}
