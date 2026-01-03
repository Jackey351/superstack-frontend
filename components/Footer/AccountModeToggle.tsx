import { useCrossMargin } from '@/context/crossMargin';
import { cn } from '@/lib/utils';
import { FC } from 'react';

const AccountModeToggle: FC = () => {
  const { accountMode, requestSwitchToBasic, requestSwitchToUnified } =
    useCrossMargin();

  return (
    <div className="flex items-center gap-0.5 rounded bg-white/4 p-0.5">
      <button
        className={cn(
          'cursor-pointer rounded px-2 py-0.5 text-xs transition-colors',
          accountMode === 'basic'
            ? 'bg-[#0092ff]/10 text-[#0092ff]'
            : 'text-slate-500',
        )}
        onClick={requestSwitchToBasic}
      >
        Basic
      </button>
      <button
        className={cn(
          'cursor-pointer rounded px-2 py-0.5 text-xs transition-colors',
          accountMode === 'unified'
            ? 'bg-[#0092ff]/10 text-[#0092ff]'
            : 'text-slate-500',
        )}
        onClick={requestSwitchToUnified}
      >
        Unified
      </button>
    </div>
  );
};

export default AccountModeToggle;
