import CopyIcon from '@/components/CopyIcon';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';

const AddressCol: FC<{
  tokenMint: string;
  isDefault: boolean;
}> = ({ tokenMint, isDefault }) => {
  return (
    <div
      className={cn(
        'items-center justify-end gap-2 font-mono text-sm',
        isDefault && 'text-slate-500',
        isDefault ? 'hidden md:flex' : 'flex',
      )}
    >
      <span className="text-xs">
        {isDefault ? '—' : `${tokenMint.slice(0, 4)}...${tokenMint.slice(-4)}`}
      </span>
      {!isDefault && (
        <CopyIcon
          value={tokenMint}
          className="text-slate-400"
          toastMessage={`${tokenMint?.slice(0, 6)}...${tokenMint?.slice(-4)} copied`}
        />
      )}
    </div>
  );
};

export default AddressCol;
