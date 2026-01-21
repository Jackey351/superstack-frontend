/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useSwapContext } from '@/components/SwapModal/context';
import { SwapModalStep } from '../context/types';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';

const TokenSelectTrigger = () => {
  const { setCurrentStep, selectedToken } = useSwapContext();

  const handleClick = () => {
    setCurrentStep(SwapModalStep.SelectToken);
  };

  return (
    <div className="mt-8" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex h-[58px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        {selectedToken ? (
          <img
            src={selectedToken?.imageUrl}
            alt={selectedToken?.name}
            className="size-7 shrink-0 grow-0 basis-7"
          />
        ) : (
          <DefaultSkeleton className="size-7 shrink-0 grow-0 basis-7 rounded-full" />
        )}
        <div className="flex h-full flex-col justify-between">
          {!selectedToken ? (
            <DefaultSkeleton className="mb-1 w-20 basis-4" />
          ) : (
            <span className="text-sm">{selectedToken?.name}</span>
          )}
          {selectedToken?.isLoading || !selectedToken ? (
            <DefaultSkeleton className="w-20 basis-3" />
          ) : (
            <span className="text-xs text-slate-500">
              {selectedToken?.withdrawableAmountInNative}{' '}
              {selectedToken?.symbol} available
            </span>
          )}
        </div>
        <ChevronRight className="ml-auto size-4 text-slate-500" />
      </div>
    </div>
  );
};

export default TokenSelectTrigger;
