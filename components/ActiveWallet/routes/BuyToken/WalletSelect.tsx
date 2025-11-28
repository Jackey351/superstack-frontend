import React from 'react';
import WalletAvatar from '../../components/WalletAvatar';
import { useActiveWallet } from '@/context/wallet';

const WalletSelect = () => {
  const { wallet } = useActiveWallet();

  return (
    <div className="bg-dark-900 mt-4 flex h-14 items-center justify-between gap-3 rounded-lg px-3 py-2.5">
      <div className="flex items-center gap-1">
        <WalletAvatar className="size-5" />
        <span>Wallet</span>
      </div>
      <div className="text-sm text-slate-500">
        {wallet?.solanaAddress?.slice(0, 4)}...
        {wallet?.solanaAddress?.slice(-4)}
      </div>
    </div>
  );
};

export default WalletSelect;
