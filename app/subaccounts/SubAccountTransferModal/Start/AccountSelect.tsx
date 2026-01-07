import React, { FC, useCallback, useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { useSubAccountTransferContext } from '../context';
import { SubAccountTransferStep } from '../context/types';
import AccountIcon from '@/public/person.svg';
import { useActiveWallet } from '@/context/wallet';

const AccountSelect: FC = () => {
  const { setCurrentStep, selectedAccountAddress } =
    useSubAccountTransferContext();
  const { hyperliquidSubAccounts } = useActiveWallet();

  const selectedAccount = useMemo(() => {
    return hyperliquidSubAccounts.find(
      (subAccount) =>
        subAccount.subAccountUser.toLowerCase() ===
        selectedAccountAddress?.toLowerCase(),
    );
  }, [hyperliquidSubAccounts, selectedAccountAddress]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setCurrentStep(SubAccountTransferStep.SelectAccount);
    },
    [setCurrentStep],
  );

  return (
    <div className="mt-4" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <div className="flex size-7 min-w-7 items-center justify-center rounded-full bg-white/10">
          <AccountIcon className="size-3.5 min-w-3.5" />
        </div>
        <span className="text-sm">{selectedAccount?.name}</span>
        <ChevronRight className="ml-auto size-4 text-slate-500" />
      </div>
    </div>
  );
};

export default AccountSelect;
