import React, { FC, MouseEvent, useCallback } from 'react';
import { formatAddress } from '@/lib/utils';
import CopyIcon from '../../CopyIcon';
import { useActiveWallet } from '@/context/wallet';
import { Check } from 'lucide-react';
import { useAccountSelector } from '../context';

const AccountItem: FC<{
  address: string;
  accountName: string;
  showAddress: boolean;
  showCheck: boolean;
}> = ({ address, accountName, showAddress, showCheck }) => {
  const { wallet, setWallet } = useActiveWallet();
  const { setAccountSelectorOpen } = useAccountSelector();

  const handleSelect = useCallback(
    (value: string) => (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setWallet({
        ethereumAddress: value,
      });
      setAccountSelectorOpen(false);
    },
    [setWallet, setAccountSelectorOpen],
  );

  return (
    <div
      className="flex cursor-pointer items-center justify-between px-3 py-2.5 hover:bg-white/4"
      onClick={handleSelect(address)}
    >
      <div>{accountName}</div>
      <div className="flex items-center justify-end gap-2">
        {showAddress && (
          <div className="group">
            <CopyIcon
              value={address}
              displayText={formatAddress(address, 4, 4, false)}
              textClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
              iconClassName="text-slate-500 group-hover:text-slate-50 transition-colors duration-200"
            />
          </div>
        )}
        {wallet?.ethereumAddress === address && showCheck && (
          <Check className="text-brand-primary size-4" />
        )}
      </div>
    </div>
  );
};

export default AccountItem;
