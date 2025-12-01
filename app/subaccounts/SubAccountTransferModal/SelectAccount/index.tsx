import React, { useCallback, useRef } from 'react';
import { useSubAccountTransferContext } from '../context';
import { SubAccountTransferStep } from '../context/types';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';
import SubAccountIcon from '@/public/person.svg';
import { SubAccountTransferAccount } from '../context/useAccountList';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';

const rowHeight = 56;

const SelectAccount = () => {
  const {
    setSelectedAccountAddress,
    setSelectedAccountIndex,
    setCurrentStep,
    accountList,
  } = useSubAccountTransferContext();
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: accountList.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
  });

  const handleAccountClick = useCallback(
    (account: SubAccountTransferAccount) => () => {
      if (account.disabled) return;
      setSelectedAccountAddress(account.address);
      setSelectedAccountIndex(account.accountIndex ?? 0);
      setCurrentStep(SubAccountTransferStep.Start);
    },
    [setSelectedAccountAddress, setSelectedAccountIndex, setCurrentStep],
  );

  return (
    <div className="flex h-[400px] w-full flex-1 flex-col overflow-hidden">
      <div ref={parentRef} className="h-full w-full overflow-auto px-4 pb-4">
        <div
          className="relative flex w-full flex-col"
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualItem) => (
            <div
              key={virtualItem.key}
              className={cn(
                'absolute top-0 left-0 flex w-full',
                'cursor-pointer pt-5',
                accountList[virtualItem.index].disabled && 'opacity-50',
              )}
              onClick={handleAccountClick(accountList[virtualItem.index])}
              style={{
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <div className="flex w-full items-center gap-2 overflow-hidden">
                {accountList[virtualItem.index].isMaster ? (
                  <WalletAvatar className="size-8 min-w-8" />
                ) : (
                  <div className="flex size-8 min-w-8 items-center justify-center rounded-full bg-white/10">
                    <SubAccountIcon className="size-4 min-w-4" />
                  </div>
                )}
                <span className="overflow-hidden text-sm text-ellipsis whitespace-nowrap">
                  {accountList[virtualItem.index].name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectAccount;
