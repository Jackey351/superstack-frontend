import { useActiveWallet } from '@/context/wallet';
import { useMisc } from '@/hooks/use-misc';
import { useVault } from '@/hooks/use-vault';
import React, { FC, MouseEvent, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check, ChevronDown } from 'lucide-react';
import WalletIcon from '@/public/wallet.svg';
import { cn, formatAddress } from '@/lib/utils';
import CopyIcon from '../CopyIcon';

const AccountSelector: FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showWalletTrigger: boolean;
  showAddress: boolean;
  showCheck: boolean;
  onClickWalletTrigger?: () => void;
}> = ({
  open,
  onOpenChange,
  showWalletTrigger,
  onClickWalletTrigger,
  showAddress,
  showCheck,
}) => {
  const t = useTranslations();
  const { wallet, setWallet, hyperliquidSubAccounts } = useActiveWallet();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const { accountName } = useMisc();

  const handleSelect = useCallback(
    (value: string) => (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setWallet({
        ethereumAddress: value,
      });
      onOpenChange(false);
    },
    [setWallet, onOpenChange],
  );

  if (
    userLeadingVaults.data.length === 0 &&
    hyperliquidSubAccounts.length === 0
  ) {
    return null;
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <ChevronDown
          className={`size-4 cursor-pointer transition-colors duration-200 ${
            open ? 'text-slate-50' : 'text-slate-500 hover:text-slate-50'
          }`}
        />
      </PopoverTrigger>
      <PopoverContent
        className="bg-white-100-gradient border-white-200 w-[260px] border p-0 backdrop-blur-[50px]"
        align="center"
        sideOffset={9}
      >
        <div className="flex w-full flex-col text-sm">
          {showWalletTrigger && (
            <div
              className={cn(
                'flex cursor-pointer items-center gap-2 px-3 py-3 hover:bg-white/4',
                'border-b border-white/4',
              )}
              onClick={onClickWalletTrigger}
            >
              <WalletIcon className="size-4" />
              {t('My Wallet')}
            </div>
          )}
          <div className={cn('px-3 text-xs text-slate-500', 'pt-3')}>
            {t('Master')}
          </div>
          <div
            className="flex cursor-pointer items-center justify-between px-3 py-2.5 hover:bg-white/4"
            onClick={handleSelect(wallet?.ethereumMainAddress ?? '')}
          >
            <div>{accountName}</div>
            <div className="flex items-center justify-end gap-2">
              {showAddress && (
                <div className="group">
                  <CopyIcon
                    value={wallet?.ethereumMainAddress ?? ''}
                    displayText={formatAddress(
                      wallet?.ethereumMainAddress,
                      4,
                      4,
                      false,
                    )}
                    textClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
                    iconClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
                  />
                </div>
              )}
              {wallet?.ethereumMainAddress === wallet?.ethereumAddress &&
                showCheck && <Check className="text-brand-primary size-4" />}
            </div>
          </div>
          {userLeadingVaults.data.length > 0 && (
            <>
              <div className="mt-3 px-3 text-xs text-slate-500">
                {t('Vaults')}
              </div>
              {userLeadingVaults.data.map((vault) => (
                <div
                  key={vault.address}
                  className="flex cursor-pointer items-center justify-between px-3 py-2 hover:bg-white/4"
                  onClick={handleSelect(vault.address)}
                >
                  <div>{vault.name}</div>
                  <div className="flex items-center justify-end gap-2">
                    {showAddress && (
                      <div className="group">
                        <CopyIcon
                          value={vault.address}
                          displayText={formatAddress(
                            vault.address,
                            4,
                            4,
                            false,
                          )}
                          textClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
                          iconClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
                        />
                      </div>
                    )}
                    {wallet?.ethereumAddress === vault.address && showCheck && (
                      <Check className="text-brand-primary size-4" />
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
          {hyperliquidSubAccounts.length > 0 && (
            <>
              <div className="mt-3 px-3 text-xs text-slate-500">
                {t('Sub Accounts')}
              </div>
              {hyperliquidSubAccounts.map((subAccount) => (
                <div
                  key={subAccount.subAccountUser}
                  className="flex cursor-pointer items-center justify-between px-3 py-2 hover:bg-white/4"
                  onClick={handleSelect(subAccount.subAccountUser)}
                >
                  <div>{subAccount.name}</div>
                  <div className="flex items-center justify-end gap-2">
                    {showAddress && (
                      <div className="group">
                        <CopyIcon
                          value={subAccount.subAccountUser}
                          displayText={formatAddress(
                            subAccount.subAccountUser,
                            4,
                            4,
                            false,
                          )}
                          textClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
                          iconClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
                        />
                      </div>
                    )}
                    {wallet?.ethereumAddress === subAccount.subAccountUser &&
                      showCheck && (
                        <Check className="text-brand-primary size-4" />
                      )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AccountSelector;
