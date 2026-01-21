import { useCrossMargin } from '@/context/crossMargin';
import { useActiveWallet } from '@/context/wallet';
import { cn } from '@/lib/utils';
import { FC, useMemo } from 'react';
import { AccountMode } from 'superstack-wallet-sdk';

const AccountModeToggle: FC = () => {
  const { wallet } = useActiveWallet();
  const { requestSwitchToBasic, requestSwitchToUnified } = useCrossMargin();

  const buttons = useMemo(
    () =>
      [
        {
          label: 'Basic',
          onClick:
            wallet?.accountMode !== AccountMode.Unified
              ? requestSwitchToUnified
              : requestSwitchToBasic,
          isActive: wallet?.accountMode !== AccountMode.Unified,
          visible: true,
        },
        {
          label: 'Unified',
          onClick:
            wallet?.accountMode === AccountMode.Unified
              ? requestSwitchToBasic
              : requestSwitchToUnified,
          isActive: wallet?.accountMode === AccountMode.Unified,
          visible:
            wallet?.isSuperstackRootEthereumAddress ||
            wallet?.isSuperstackSubAccountEthereumAddress,
        },
      ].filter((button) => button.visible),
    [
      wallet?.accountMode,
      requestSwitchToBasic,
      requestSwitchToUnified,
      wallet?.isSuperstackRootEthereumAddress,
      wallet?.isSuperstackSubAccountEthereumAddress,
    ],
  );

  if (buttons.length < 2) {
    return null;
  }

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-white/4">
      {buttons.map((button) => (
        <button
          key={button.label}
          className={cn(
            'cursor-pointer rounded-md border border-transparent px-2 py-0.5 text-xs transition-colors',
            button.isActive
              ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/4'
              : 'text-slate-500',
          )}
          onClick={button.onClick}
        >
          {button.label}
        </button>
      ))}
    </div>
  );
};

export default AccountModeToggle;
