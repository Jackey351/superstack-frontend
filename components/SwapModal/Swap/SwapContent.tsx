import React, { FC } from 'react';
import Transfer from './Transfer';

const SwapContent: FC = () => {
  return (
    <div className="relative flex h-full flex-1 flex-col gap-0 overflow-hidden">
      <div className="flex w-full flex-1 flex-col gap-4 px-4 pt-9 pb-5.25">
        {/* <div className="relative flex items-center justify-between">
          <div>
            <ArrowLeft className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
          </div>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm">
            Swap
          </span>
          <SlippageSetting
            slippage={slippage}
            handleSetSlippage={handleSetSlippage}
          />
        </div> */}
        {/* <SwapForm key={`${selectedPayToken?.id}-${selectedReceiveToken?.id}`} /> */}
        <Transfer />
      </div>
    </div>
  );
};

export default SwapContent;
