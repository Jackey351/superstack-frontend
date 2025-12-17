import React, { FC } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { useMisc } from '@/hooks/use-misc';
import { useVault } from '@/hooks/use-vault';
import { useTranslations } from 'next-intl';
import AccountItem from './AccountItem';

const AccountGroup: FC<{
  mainAccountAddress: string;
}> = () => {
  const t = useTranslations();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const { accountName } = useMisc();

  return (
    <div className="flex w-full flex-col text-sm">
      <AccountItem
        address={wallet?.ethereumMainAddress ?? ''}
        accountName={accountName}
        showAddress
        showCheck
      />
      {hyperliquidSubAccounts.length > 0 && (
        <>
          <div className="px-3 text-xs text-slate-500">{t('Sub Accounts')}</div>
          {hyperliquidSubAccounts.map((subAccount) => (
            <AccountItem
              key={subAccount.subAccountUser}
              address={subAccount.subAccountUser}
              accountName={subAccount.name}
              showAddress
              showCheck
            />
          ))}
        </>
      )}
      {userLeadingVaults.data.length > 0 && (
        <>
          <div className="px-3 text-xs text-slate-500">{t('Vaults')}</div>
          {userLeadingVaults.data.map((vault) => (
            <AccountItem
              key={vault.address}
              address={vault.address}
              accountName={vault.name}
              showAddress
              showCheck
            />
          ))}
        </>
      )}
    </div>
  );
};

export default AccountGroup;
