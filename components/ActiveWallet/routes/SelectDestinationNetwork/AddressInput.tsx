import { cn, isProbablyBtcAddress } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { useEffect, useMemo, useState } from 'react';
import { PublicKey } from '@solana/web3.js';
import { isAddress } from 'viem';
import { ArrowRight } from 'lucide-react';
import { NetworkType } from '@/components/WithdrawToModal/store';

export interface AddressInputProps {
  addressType?: NetworkType;
  onConfirm: (address: string) => void;
}

export const AddressInput = ({ addressType, onConfirm }: AddressInputProps) => {
  const [address, setAddress] = useState('');
  const [addressValid, setAddressValid] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isLabelFloating = isFocused || address.length > 0;

  const label = useMemo(() => {
    const map: Record<NetworkType, string> = {
      [NetworkType.BITCOIN]: 'Bitcoin address',
      [NetworkType.SOLANA]: 'Solana address',
      [NetworkType.HYPERLIQUID]: 'HyperCore address',
      [NetworkType.HYPEREVM]: 'HyperEVM address',
      [NetworkType.ETHEREUM]: 'Ethereum address',
      [NetworkType.ARBITRUM]: 'Arbitrum address',
      [NetworkType.BASE]: 'Base address',
      [NetworkType.BSC]: 'BSC address',
    };

    return addressType ? (map[addressType] ?? 'Address') : 'Address';
  }, [addressType]);

  useEffect(() => {
    if (address) {
      try {
        if (addressType === NetworkType.SOLANA) {
          const key = new PublicKey(address);
          setAddressValid(PublicKey.isOnCurve(key.toBytes()));
        } else if (addressType === NetworkType.BITCOIN) {
          setAddressValid(isProbablyBtcAddress(address));
        } else {
          setAddressValid(isAddress(address));
        }
      } catch {
        setAddressValid(false);
      }
    } else {
      setAddressValid(false);
    }
  }, [address, addressType]);

  return (
    <div className="">
      <div
        className={cn(
          'border-white-200 focus-visible:border-dark-700 relative h-13 w-full rounded-lg border bg-black/40',
        )}
      >
        <label
          className={cn(
            'pointer-events-none absolute left-3 text-slate-500 transition-all duration-200 ease-in-out',
            isLabelFloating
              ? 'top-0.5 py-1 text-xs'
              : 'top-1/2 -translate-y-1/2 text-sm',
          )}
        >
          {label}
        </label>
        <Input
          spellCheck={false}
          className={cn(
            'p absolute w-full border-none bg-transparent pr-10 pb-2 pl-3 text-sm ring-0',
            isLabelFloating
              ? 'bottom-0 h-8'
              : 'bottom-1/2 h-16 translate-y-1/2',
          )}
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
          }}
          onFocus={() => {
            setIsFocused(true);
          }}
          onBlur={() => {
            setIsFocused(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && addressValid) {
              onConfirm(address);
            }
          }}
        />
        <div
          className={cn(
            'absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-2 text-slate-500',
            addressValid && 'text-brand-primary',
          )}
          onClick={() => {
            if (addressValid) {
              onConfirm(address);
            }
          }}
        >
          <ArrowRight className="absolute top-1/2 right-3 size-5 translate-x-2 -translate-y-1/2 transform transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
        </div>
      </div>
    </div>
  );
};
