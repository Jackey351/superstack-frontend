import React, { FC } from 'react';
import { Loader2 } from 'lucide-react';
import TokenIcon from '@/components/ActiveWallet/components/TokenIcon';
import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
// import { DepositStep, useDepositStep } from './store';

const SelectedToken: FC<{
  selectedToken: AccountToken | null;
  loading: boolean;
}> = ({ selectedToken, loading }) => {
  // const [, setDepositStep] = useDepositStep();
  // const handleClick = () => {
  //   setDepositStep(DepositStep.SELECT_TOKEN);
  // };

  return (
    <div
    // onClick={handleClick}
    >
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex items-center gap-3 rounded-lg border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <TokenIcon token={selectedToken} size={28} />
        <div className="flex h-full flex-col justify-between">
          <span className="text-sm">{selectedToken?.name}</span>
          <span className="flex items-center gap-1 text-xs text-slate-500">
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              (selectedToken?.displayAmount ?? 0)
            )}{' '}
            {selectedToken?.symbol} available
          </span>
        </div>
        {/* <ChevronRight className="ml-auto size-4 text-slate-500" /> */}
      </div>
    </div>
  );
};

export default SelectedToken;
