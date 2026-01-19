import { TokenChain } from '@/services/OrderService/types';
import { useState, useCallback, useEffect } from 'react';
import { TransferableToken } from './useTokenList';
import { useActiveWallet } from '@/context/wallet';

export interface AccountValue {
  address: string;
  parentAddress: string;
  name: string;
  isUnifiedMode: boolean;
  isParentUnifiedMode: boolean;
}

export function useHandlers({
  selectedToken,
  isOpen,
}: {
  selectedToken: TransferableToken | null;
  isOpen: boolean;
}) {
  const { wallet } = useActiveWallet();
  const [sourceChain, setSourceChain] = useState(TokenChain.HyperPerps);
  const [targetChain, setTargetChain] = useState(TokenChain.HyperCore);
  const [fromAccount, setFromAccount] = useState<AccountValue | undefined>(
    undefined,
  );
  const [toAccount, setToAccount] = useState<AccountValue | undefined>(
    undefined,
  );

  const handleSwitchPayReceive = useCallback(
    (e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();
      if (
        !selectedToken ||
        !fromAccount ||
        !toAccount ||
        !sourceChain ||
        !targetChain
      ) {
        return;
      }
      // const payAmountInNative = form.getValues('core.pay.amountInNative');
      setFromAccount(toAccount);
      setToAccount(fromAccount);
      setSourceChain(targetChain);
      setTargetChain(sourceChain);
      // setTimeout(() => {
      //   calculatorRef.current.handleReceiveAmountInNativeChange({
      //     value: payAmountInNative,
      //   });
      // }, 0);
    },
    [fromAccount, toAccount, selectedToken, sourceChain, targetChain],
  );
  const handleSelectFromAccount = useCallback(
    (account: AccountValue) => {
      if (
        account.address === toAccount?.address &&
        sourceChain === targetChain
      ) {
        handleSwitchPayReceive();
        return;
      }
      setFromAccount(account);
    },
    [handleSwitchPayReceive, sourceChain, targetChain, toAccount?.address],
  );
  const handleSelectToAccount = useCallback(
    (account: AccountValue) => {
      if (
        account.address === fromAccount?.address &&
        sourceChain === targetChain
      ) {
        handleSwitchPayReceive();
        return;
      }
      setToAccount(account);
    },
    [fromAccount?.address, handleSwitchPayReceive, sourceChain, targetChain],
  );
  const handleSelectSourceChain = useCallback(
    (chain: TokenChain) => {
      if (
        chain === targetChain &&
        fromAccount?.address === toAccount?.address
      ) {
        handleSwitchPayReceive();
        return;
      }
      setSourceChain(chain);
    },
    [handleSwitchPayReceive, fromAccount, toAccount, targetChain],
  );
  const handleSelectTargetChain = useCallback(
    (chain: TokenChain) => {
      if (
        chain === sourceChain &&
        fromAccount?.address === toAccount?.address
      ) {
        handleSwitchPayReceive();
        return;
      }
      setTargetChain(chain);
    },
    [handleSwitchPayReceive, fromAccount, toAccount, sourceChain],
  );

  useEffect(() => {
    setFromAccount((prev) => {
      if (wallet?.ethereumAddress) {
        if (!prev || !isOpen) {
          return {
            address: wallet.ethereumAddress,
            parentAddress: wallet.ethereumMainAddress,
            name: wallet.accountName,
            isUnifiedMode: wallet.isUnifiedMode,
            isParentUnifiedMode: wallet.isMainUnifiedMode,
          };
        }
      }
      return prev;
    });
  }, [
    isOpen,
    wallet?.accountName,
    wallet?.ethereumAddress,
    wallet?.ethereumMainAddress,
    wallet?.isMainUnifiedMode,
    wallet?.isUnifiedMode,
  ]);
  useEffect(() => {
    setToAccount((prev) => {
      if (wallet?.ethereumAddress) {
        if (!prev || !isOpen) {
          return {
            address: wallet.ethereumAddress,
            parentAddress: wallet.ethereumMainAddress,
            name: wallet.accountName,
            isUnifiedMode: wallet.isUnifiedMode,
            isParentUnifiedMode: wallet.isMainUnifiedMode,
          };
        }
      }
      return prev;
    });
  }, [
    wallet?.ethereumAddress,
    wallet?.accountName,
    wallet?.ethereumMainAddress,
    wallet?.isUnifiedMode,
    wallet?.isMainUnifiedMode,
    isOpen,
  ]);

  return {
    sourceChain,
    targetChain,
    fromAccount,
    toAccount,
    handleSelectSourceChain,
    handleSelectTargetChain,
    handleSelectFromAccount,
    handleSelectToAccount,
    handleSwitchPayReceive,
  };
}
