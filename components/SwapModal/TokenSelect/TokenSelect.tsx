import React, { FC } from 'react';
import { ChevronRight } from 'lucide-react';
import { SwapModalStep, useSwapContext } from '@/components/SwapModal/context';
import TokenIcon from '@/components/ActiveWallet/components/TokenIcon';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';

const TokenSelect: FC<{
  selectedToken: AccountToken | null;
}> = ({ selectedToken }) => {
  const { setCurrentStep } = useSwapContext();

  const handleClick = () => {
    setCurrentStep(SwapModalStep.SelectToken);
  };

  const symbol = selectedToken?.displaySymbol || selectedToken?.symbol;

  return (
    <div className="mt-8" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <TokenIcon token={selectedToken} size={28} />
        {symbol && (
          <div className="flex h-full flex-col justify-between">
            <span className="text-sm">
              {selectedToken?.displaySymbol || selectedToken?.name}
            </span>
            <span className="text-xs text-slate-500">
              {selectedToken?.withdrawable
                ? selectedToken?.withdrawable
                : selectedToken?.displayAmount}{' '}
              {symbol} available
            </span>
          </div>
        )}
        <ChevronRight className="ml-auto size-4 text-slate-500" />
      </div>
    </div>
  );
};

export default TokenSelect;
