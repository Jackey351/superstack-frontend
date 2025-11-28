import React, { FC } from 'react';
import { ChevronDown } from 'lucide-react';
import TokenIcon from '../../ActiveWallet/components/TokenIcon';
import { SwapModalStep, useSwapContext } from '../context';

const TokenSelectTrigger: FC<{
  side: 'pay' | 'receive';
}> = ({ side }) => {
  const {
    selectedPayToken,
    selectedReceiveToken,
    setCurrentStep,
    setTokenSelectSide,
    swapableTokenList,
  } = useSwapContext();

  return (
    <div
      className="flex cursor-pointer flex-row items-center gap-1"
      onClick={() => {
        if (swapableTokenList.length > 2) {
          setTokenSelectSide(side);
          setCurrentStep(SwapModalStep.SelectToken);
        }
      }}
    >
      <TokenIcon
        token={side === 'pay' ? selectedPayToken : selectedReceiveToken}
        size={16}
      />
      <span className="overflow-hidden text-lg text-ellipsis whitespace-nowrap text-slate-50">
        {side === 'pay' ? selectedPayToken?.name : selectedReceiveToken?.name}
      </span>
      {swapableTokenList.length > 2 && (
        <ChevronDown className="size-4 text-slate-500" />
      )}
    </div>
  );
};

export default TokenSelectTrigger;
