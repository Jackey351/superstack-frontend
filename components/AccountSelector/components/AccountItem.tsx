import React, { FC, MouseEvent, useCallback } from 'react';
import { cn, formatAddress } from '@/lib/utils';
import CopyIcon from '../../CopyIcon';
import { useActiveWallet } from '@/context/wallet';
import { Check } from 'lucide-react';
import { useAccountSelector } from '../context';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';

const AccountItem: FC<{
  address: string;
  accountName: string;
  showAddress: boolean;
  showCheck: boolean;
  className?: string;
}> = ({ address, accountName, showAddress, showCheck, className }) => {
  const t = useTranslations();
  const { wallet, setWallet } = useActiveWallet();
  const { setAccountSelectorOpen } = useAccountSelector();

  const handleSelect = useCallback(
    (value: string, name: string) => (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setWallet({
        ethereumAddress: value,
      });
      toast.success(t('switch_to_account', { accountName: name }));
      setAccountSelectorOpen(false);
    },
    [setWallet, setAccountSelectorOpen, t],
  );

  return (
    <div
      className={cn(
        'flex cursor-pointer items-center justify-between gap-4 p-3 hover:bg-white/4',
        className,
      )}
      onClick={handleSelect(address, accountName)}
    >
      <div className="flex min-w-0 items-center gap-2">
        <WalletAvatar className="size-4 shrink-0" address={address} />
        <span className="max-w-[120px] truncate">{accountName}</span>
        {wallet?.ethereumAddress === address && showCheck && (
          <Check className="text-brand-primary size-3.5 shrink-0" />
        )}
      </div>
      <div className="flex items-center justify-end gap-2">
        {showAddress && (
          <div className="group">
            <CopyIcon
              value={address}
              displayText={formatAddress(address, 4, 4)}
              textClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
              iconClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountItem;
