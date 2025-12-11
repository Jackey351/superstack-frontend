import { useActiveWallet } from '@/context/wallet';
import { useMisc } from '@/hooks/use-misc';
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
  const { accountName } = useMisc();

  return useMemo<SubAccountTransferAccount[]>(() => {
    if (!wallet?.ethereumMainAddress) return [];

    return [
      {
        name: `${accountName} (${t('Master')})`,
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
  }, [accountName, hyperliquidSubAccounts, t, wallet?.ethereumMainAddress]);
}
