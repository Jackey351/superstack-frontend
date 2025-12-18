import React, { FC } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { useVault } from '@/hooks/use-vault';
import { useTranslations } from 'next-intl';
import AccountItem from './AccountItem';
import { useWallet } from 'superstack-wallet-sdk';

const AccountGroup: FC<{
  mainAccountAddress: string;
}> = ({ mainAccountAddress }) => {
  const t = useTranslations();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const { walletInfo } = useWallet();
  const {
    vault: { userLeadingVaults },
  } = useVault();

  let accountName = '';
  const accountIndex =
    walletInfo?.wallets.find((w) => w.address === mainAccountAddress)
      ?.account_index ?? -1;
  if (accountIndex === 0) {
    accountName = walletInfo?.account_info.name ?? 'Main';
  } else if (accountIndex > 0) {
    accountName =
      walletInfo?.account_info.sub_accounts.find(
        (w) => w.account_index === accountIndex,
      )?.name ?? '';
  }

  return (
    <div className="flex w-full flex-col text-sm">
      <AccountItem
        address={mainAccountAddress}
        accountName={accountName}
        showAddress
        showCheck
      />
      {hyperliquidSubAccounts.length > 0 &&
        mainAccountAddress === wallet?.ethereumMainAddress && (
          <>
            <div className="px-3 text-xs text-slate-500">
              {t('Sub Accounts')}
            </div>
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
      {userLeadingVaults.data.length > 0 &&
        mainAccountAddress === wallet?.ethereumMainAddress && (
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
