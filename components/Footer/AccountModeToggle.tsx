import { useCrossMargin } from '@/context/crossMargin';
import { cn } from '@/lib/utils';
import { FC } from 'react';
import { AccountMode } from 'superstack-wallet-sdk';

const AccountModeToggle: FC = () => {
  const { accountMode, requestSwitchToBasic, requestSwitchToUnified } =
    useCrossMargin();

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-white/4">
      <button
        className={cn(
          'cursor-pointer rounded-md border border-transparent px-2 py-0.5 text-xs transition-colors',
          accountMode !== AccountMode.Unified
            ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/4'
            : 'text-slate-500',
        )}
        onClick={
          accountMode !== AccountMode.Unified
            ? requestSwitchToUnified
            : requestSwitchToBasic
        }
      >
        Basic
      </button>
      <button
        className={cn(
          'cursor-pointer rounded-md border border-transparent px-2 py-0.5 text-xs transition-colors',
          accountMode === AccountMode.Unified
            ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/4'
            : 'text-slate-500',
        )}
        onClick={
          accountMode === AccountMode.Unified
            ? requestSwitchToBasic
            : requestSwitchToUnified
        }
      >
        Unified
      </button>
    </div>
  );
};

export default AccountModeToggle;
