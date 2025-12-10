import React, { useCallback, useState } from 'react';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';
import { X, Settings } from 'lucide-react';
import { useNavigate } from 'react-router';
import AccountName from './AccountName';
import VaultIcon from '@/public/vault.svg';
import SubAccountIcon from '@/public/person.svg';
import { useActiveWallet } from '@/context/wallet';
import { useVault } from '@/hooks/use-vault';
import AccountSelector from '@/components/AccountSelector';
import { useActiveWalletContext } from '@/components/ActiveWallet/context';
import { useMisc } from '@/hooks/use-misc';

const Header = () => {
  const navigate = useNavigate();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const hasMultipleAccounts =
    userLeadingVaults.data.length > 0 || hyperliquidSubAccounts.length > 0;
  const { accountName } = useMisc();
  const { drawerAnimationEnded } = useActiveWalletContext();

  const handleClose = useCallback(() => {
    window.dispatchEvent(new Event('wallet-close'));
  }, []);
  const handleMouseEnter = useCallback(() => {
    if (!hasMultipleAccounts || !drawerAnimationEnded) return;
    setAccountSelectorOpen(true);
  }, [hasMultipleAccounts, drawerAnimationEnded]);
  const handleMouseLeave = useCallback(() => {
    setAccountSelectorOpen(false);
  }, []);

  return (
    <div className="flex items-center justify-between px-4">
      <div className="flex items-center justify-center gap-2.5 py-1">
        <div
          className="flex items-center gap-2"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {wallet?.isHyperliquidVaultEthereumAddress ? (
            <VaultIcon className="size-5 text-slate-500" />
          ) : wallet?.isHyperliquidSubAccountEthereumAddress ? (
            <SubAccountIcon className="size-3 text-slate-500" />
          ) : (
            <WalletAvatar className="size-5" />
          )}
          <div className="flex items-center gap-2">
            <span className="cursor-pointer text-base">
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
            {hasMultipleAccounts && (
              <AccountSelector
                showAddress={false}
                showCheck
                open={accountSelectorOpen}
                onOpenChange={setAccountSelectorOpen}
                showWalletTrigger={false}
              />
            )}
          </div>
        </div>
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
