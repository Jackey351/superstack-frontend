import React, { useCallback, useState } from 'react';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';
import { X, Settings, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router';
import AccountName from './AccountName';
import VaultIcon from '@/public/vault.svg';
import SubAccountIcon from '@/public/person.svg';
import { useActiveWallet } from '@/context/wallet';
import { useVault } from '@/hooks/use-vault';
import AccountSelector from '@/components/AccountSelector';
import { useMisc } from '@/hooks/use-misc';

const Header = () => {
  const navigate = useNavigate();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const { accountName } = useMisc();

  const handleClose = useCallback(() => {
    window.dispatchEvent(new Event('wallet-close'));
  }, []);

  return (
    <div className="flex items-center justify-between px-4">
      <div className="flex items-center justify-center gap-2.5 py-1">
        <AccountSelector
          open={accountSelectorOpen}
          onOpenChange={setAccountSelectorOpen}
          trigger={
            <div className="group flex cursor-pointer items-center gap-2">
              {wallet?.isHyperliquidVaultEthereumAddress ? (
                <div className="flex size-5 items-center justify-center rounded-full bg-white/10">
                  <VaultIcon className="size-2.5 text-slate-200" />
                </div>
              ) : wallet?.isHyperliquidSubAccountEthereumAddress ? (
                <div className="flex size-5 items-center justify-center rounded-full bg-white/10">
                  <SubAccountIcon className="size-2.5 text-slate-200" />
                </div>
              ) : (
                <WalletAvatar className="size-5" />
              )}
              <span className="text-base">
                {wallet?.isHyperliquidVaultEthereumAddress
                  ? userLeadingVaults.data.find(
                      (vault) => vault.address === wallet?.ethereumAddress,
                    )?.name
                  : wallet?.isHyperliquidSubAccountEthereumAddress
                    ? hyperliquidSubAccounts.find(
                        (subAccount) =>
                          subAccount.subAccountUser === wallet?.ethereumAddress,
                      )?.name
                    : accountName}
              </span>
              <ChevronDown
                className={`size-4 transition-colors duration-200 ${
                  accountSelectorOpen
                    ? 'text-slate-50'
                    : 'text-slate-500 group-hover:text-slate-50'
                }`}
              />
            </div>
          }
        />
        <AccountName />
      </div>
      <div className="flex items-center gap-4">
        <span
          className="max-w-[120px] cursor-pointer truncate px-1 text-xs text-slate-500 transition-colors duration-200 hover:text-slate-50"
          onClick={() => navigate('/settings')}
        >
          <Settings className="size-5" />
        </span>
        <div
          className="flex cursor-pointer items-center justify-center rounded-full bg-white/8 p-1.5 transition-colors duration-200 hover:bg-white/20 md:hidden"
          onClick={handleClose}
        >
          <X className="size-5 text-slate-400" />
        </div>
      </div>
    </div>
  );
};

export default Header;
