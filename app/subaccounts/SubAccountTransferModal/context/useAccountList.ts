import { useActiveWallet } from '@/context/wallet';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

export interface SubAccountTransferAccount {
  name: string;
  address: `0x${string}`;
  isMaster: boolean;
  disabled: boolean;
  accountIndex?: number;
}

export function useAccountList() {
  const t = useTranslations();
  const { hyperliquidSubAccounts, wallet } = useActiveWallet();

  return useMemo<SubAccountTransferAccount[]>(() => {
    if (!wallet?.ethereumMainAddress) return [];

    return [
      {
        name: `${wallet?.mainAccountName} (${t('Master')})`,
        address: wallet.ethereumMainAddress as `0x${string}`,
        isMaster: true,
        disabled: true,
      },
      ...hyperliquidSubAccounts.map((subAccount) => ({
        name: subAccount.name,
        address: subAccount.subAccountUser as `0x${string}`,
        isMaster: false,
        disabled: false,
      })),
    ];
  }, [
    wallet?.mainAccountName,
    hyperliquidSubAccounts,
    t,
    wallet?.ethereumMainAddress,
  ]);
}
