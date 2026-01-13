import SolIcon from '@/components/SolIcon';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import IconEthereum from '@/public/icon-ethereum.svg';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import IconBase from '@/public/icon-base.svg';
import { useMemo } from 'react';
import { NetworkType } from '@/components/WithdrawToModal/store';

export interface AddressInputProps {
  addressType: NetworkType;
  address: string;
}

export const AddressInput = ({ addressType, address }: AddressInputProps) => {
  const Icon = useMemo(() => {
    switch (addressType) {
      case NetworkType.SOLANA:
        return <SolIcon className="size-5" />;
      case NetworkType.HYPERLIQUID:
        return <HyperliquidIcon className="size-5" />;
      case NetworkType.ETHEREUM:
        return <IconEthereum className="size-5" />;
      case NetworkType.ARBITRUM:
        return <IconArbitrum className="size-5" />;
      case NetworkType.BASE:
        return <IconBase className="size-5" />;
      default:
        return null;
    }
  }, [addressType]);

  return (
    <div className="border-white-200 focus-visible:border-dark-700 bg-dark-950 relative mt-4 flex h-13 w-full items-center gap-2 rounded-md border px-4">
      {Icon}
      <span className="text-slate-50">
        {address.slice(0, 5)}...{address.slice(-5)}
      </span>
    </div>
  );
};
