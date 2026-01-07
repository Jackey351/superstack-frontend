/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import React, { FC, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { useVaultActionsContext } from '../context';
import { VaultActionsStep, VaultActionsType } from '../context/types';

const TokenSelect: FC = () => {
  const { setCurrentStep, selectedToken, availableTokenList, type } =
    useVaultActionsContext();

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (availableTokenList.length < 2) {
        return;
      }
      setCurrentStep(VaultActionsStep.SelectToken);
    },
    [availableTokenList.length, setCurrentStep],
  );

  if (type === VaultActionsType.HyperbeatWithdraw) {
    return null;
  }

  return (
    <div className="mt-8" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <img src={selectedToken?.imageUrl} className="size-7 rounded-full" />
        <div className="flex h-full flex-col justify-between">
          <span className="text-sm">{selectedToken?.name}</span>
          <span className="text-xs text-slate-500">
            {selectedToken?.amountNative} {selectedToken?.name} available
          </span>
        </div>
        {availableTokenList.length > 1 && (
          <ChevronRight className="ml-auto size-4 text-slate-500" />
        )}
      </div>
    </div>
  );
};

export default TokenSelect;
