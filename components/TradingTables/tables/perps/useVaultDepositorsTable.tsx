import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { useTranslations } from 'next-intl';
import { BasicTextHeader } from '../../cells/BasicText';
import { useParams } from 'next/navigation';
import {
  WalletAddressCell,
  WalletAddressHeader,
} from '../../cells/WalletAddress';
import { useQueryVaultDetail } from '@/context/vault/hyperliquid/hooks/useQueryVaultDetail';
import { VaultDetailsResponse } from '@nktkas/hyperliquid';
import { useIsMobile } from '@/hooks/use-mobile';

export type VaultDepositor =
  NonNullable<VaultDetailsResponse>['followers'][number];

export function useVaultDepositorsTable() {
  const { id: vaultAddress } = useParams();
  const t = useTranslations();
  const { data } = useQueryVaultDetail({
    vaultAddress: vaultAddress as string,
  });

  const isMobile = useIsMobile();

  const vaultDepositorsColumns = useMemo(() => {
    return [
      {
        header: <WalletAddressHeader title={t('Depositor')} align="left" />,
        cell: (row: VaultDepositor) => {
          const address =
            row.user === 'Leader' ? (data?.leader ?? '') : row.user;
          return (
            <WalletAddressCell
              address={address}
              prefix={row.user === 'Leader' ? `(${t('Leader')}) ` : ''}
              href={`https://app.hyperliquid.xyz/explorer/address/${address}`}
              filterKey={undefined}
              align="left"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Vault Amount')} />,
        cell: (row: VaultDepositor) => {
          return (
            <BasicNumberCell
              amount={row.vaultEquity}
              prefix="$"
              align={isMobile ? 'left' : 'right'}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Unrealized PnL')} />,
        cell: (row: VaultDepositor) => {
          return (
            <BasicNumberCell
              amount={row.pnl}
              prefix="$"
              colored
              align={isMobile ? 'left' : 'right'}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('All-time PnL')} />,
        cell: (row: VaultDepositor) => {
          return (
            <BasicNumberCell
              amount={row.allTimePnl}
              prefix="$"
              colored
              align={isMobile ? 'left' : 'right'}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Days Following')} />,
        cell: (row: VaultDepositor) => {
          return (
            <BasicNumberCell
              amount={row.daysFollowing}
              align={isMobile ? 'left' : 'right'}
            />
          );
        },
      },
    ];
  }, [data?.leader, isMobile, t]);

  return {
    vaultDepositorsColumns,
    vaultDepositorsData: data?.followers ?? [],
    vaultDepositorsLoading: false,
    vaultDepositorsError: null,
    handleVaultDepositorsRowClick: () => {},
  };
}
