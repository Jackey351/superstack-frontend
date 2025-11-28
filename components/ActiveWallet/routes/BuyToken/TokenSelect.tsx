import React from 'react';
import { useBalance } from '@/hooks/use-balance';
import SolIcon from '@/components/SolIcon';

const TokenSelect = () => {
  const { solBalance } = useBalance();
  return (
    <div className="bg-dark-900 mt-9 flex items-center gap-3 rounded-lg px-3 py-2.5">
      <SolIcon className="size-7" />
      <div className="flex h-full flex-col justify-between">
        <span className="text-sm">Solana</span>
        <span className="text-xs text-slate-500">
          {solBalance} SOL available
        </span>
      </div>
    </div>
  );
};

export default TokenSelect;
