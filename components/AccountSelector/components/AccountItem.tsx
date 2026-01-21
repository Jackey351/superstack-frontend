import React, { FC, MouseEvent, useCallback } from 'react';
import { cn, formatAddress } from '@/lib/utils';
import CopyIcon from '../../CopyIcon';
import { useActiveWallet } from '@/context/wallet';
import { Check } from 'lucide-react';
import { useAccountSelector } from '../context';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';
import SubAccountIcon from '@/public/person.svg';

const AccountItem: FC<{
  address: string;
  parentAddress: string;
  accountName: string;
  showAddress: boolean;
  showCheck: boolean;
  className?: string;
  isSubAccount?: boolean;
}> = ({
  address,
  parentAddress,
  accountName,
  showAddress,
  showCheck,
  className,
  isSubAccount,
}) => {
  const t = useTranslations();
  const { wallet, setWallet } = useActiveWallet();
  const { setAccountSelectorOpen } = useAccountSelector();

  const handleSelect = useCallback(
    (value: string, name: string) => (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setWallet({
        ethereumAddress: value,
        parentEthereumAddress: parentAddress,
      });
      toast.success(t('switch_to_account', { accountName: name }));
      setAccountSelectorOpen(false);
    },
    [setWallet, setAccountSelectorOpen, t, parentAddress],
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
        {isSubAccount ? (
          <div className="flex size-4 shrink-0 items-center justify-center rounded-full bg-white/10">
            <SubAccountIcon className="size-2 text-slate-200" />
          </div>
        ) : (
          <WalletAvatar className="size-4 shrink-0" address={address} />
        )}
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
              toastMessage={`${address?.slice(0, 6)}...${address?.slice(-4)} copied`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountItem;
