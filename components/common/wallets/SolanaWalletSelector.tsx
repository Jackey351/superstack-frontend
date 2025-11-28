'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useWallet, Wallet } from '@solana/wallet-adapter-react';
import { PhantomWalletName } from '@solana/wallet-adapter-phantom';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import IconPhantom from '@/public/icon-phantom.svg';
import IconMetamask from '@/public/icon-metamask.svg';
import IconOKX from '@/public/icon-okx-wallet.svg';

export type SolanaWalletType = 'phantom' | 'metamask' | 'okx';

export interface SolanaWalletSelectorProps {
  className?: string;
  disabled?: boolean;
  /** Invoked when the user chooses a wallet option before the connect flow begins. */
  onSelect?: (walletType: SolanaWalletType) => void;
  /** Invoked once the connect flow resolves with an address. */
  onConnectSuccess?: (payload: {
    walletType: SolanaWalletType;
    address: string;
  }) => void;
  /** Invoked when the connect flow fails. */
  onConnectError?: (payload: {
    walletType: SolanaWalletType;
    error: unknown;
  }) => void;
}

type OptionDescriptor = {
  id: string;
  type: SolanaWalletType;
  label: string;
  icon: React.ReactNode;
  wallet?: Wallet;
  warningMessage: string;
  notInstalled: boolean;
};

// TODO: expose the shared selector so login views can reuse it.
export const SolanaWalletSelector = ({
  className,
  disabled,
  onSelect,
  onConnectSuccess,
  onConnectError,
}: SolanaWalletSelectorProps) => {
  const t = useTranslations();
  const { wallets, select, publicKey } = useWallet();

  const [loadingId, setLoadingId] = useState<string | null>(null);

  const phantom = useMemo(
    () => wallets.find((wallet) => wallet.adapter.name === PhantomWalletName),
    [wallets],
  );
  const solanaMetamask = useMemo(
    () => wallets.find((wallet) => wallet.adapter.name === 'MetaMask'),
    [wallets],
  );
  const okxWallet = useMemo(
    () => wallets.find((wallet) => wallet.adapter.name === 'OKX Wallet'),
    [wallets],
  );

  const options = useMemo<OptionDescriptor[]>(
    () =>
      [
        {
          id: 'phantom',
          type: 'phantom' as SolanaWalletType,
          label: 'Phantom',
          icon: <IconPhantom className="size-5 rounded-full" />,
          wallet: phantom,
          warningMessage: t('Phantom wallet not found'),
          notInstalled: !phantom,
        },
        {
          id: 'sol-metamask',
          type: 'metamask' as SolanaWalletType,
          label: 'Metamask',
          icon: <IconMetamask className="size-5 rounded-full" />,
          wallet: solanaMetamask,
          warningMessage: t('Metamask wallet not found'),
          notInstalled: !solanaMetamask,
        },
        {
          id: 'sol-okx',
          type: 'okx' as SolanaWalletType,
          label: t('OKX Wallet'),
          icon: <IconOKX className="size-5 rounded-full" />,
          wallet: okxWallet,
          warningMessage: t('OKX Wallet not found'),
          notInstalled: !okxWallet,
        },
      ].sort((a, b) => (a.notInstalled ? 1 : 0) - (b.notInstalled ? 1 : 0)),
    [okxWallet, phantom, solanaMetamask, t],
  );

  const handleConnect = useCallback(
    async (descriptor: OptionDescriptor) => {
      const { wallet, type } = descriptor;
      if (!wallet) {
        toast.warning(descriptor.warningMessage);
        return;
      }

      onSelect?.(type);

      try {
        setLoadingId(descriptor.id);
        select(wallet.adapter.name);
        await new Promise((resolve) => setTimeout(resolve, 500));
        const result = (await wallet.adapter.connect()) as
          | { publicKey?: { toBase58(): string } }
          | undefined;

        const address =
          result?.publicKey?.toBase58() ??
          wallet.adapter.publicKey?.toBase58() ??
          publicKey?.toBase58() ??
          '';

        if (!address) {
          toast.error('Failed to connect wallet');
          throw new Error('Unable to resolve Solana wallet address');
        }

        onConnectSuccess?.({ walletType: type, address });
      } catch (error) {
        console.error('Failed to connect to Solana wallet:', error);
        onConnectError?.({ walletType: descriptor.type, error });
      } finally {
        setLoadingId(null);
      }
    },
    [onConnectError, onConnectSuccess, onSelect, publicKey, select],
  );

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {options.map((option) => {
        const notInstalled = !option.wallet;
        return (
          <Button
            key={option.id}
            variant="ghost"
            className={cn(
              'group bg-white-300 border-white-100 relative flex h-12 w-full items-center justify-between rounded-lg border px-3 hover:bg-white/8',
              notInstalled && 'opacity-50',
            )}
            onClick={() => {
              if (disabled || loadingId) {
                return;
              }
              if (notInstalled) {
                toast.warning(option.warningMessage);
                return;
              }
              void handleConnect(option);
            }}
            disabled={disabled || loadingId !== null}
          >
            <div className="flex items-center gap-3">
              {option.icon}
              <span className="text-base text-slate-50">{option.label}</span>
            </div>
            {notInstalled ? (
              <span className="text-xs text-slate-500">
                {t('Not Installed')}
              </span>
            ) : loadingId === option.id ? (
              <Loader2 className="text-brand-primary absolute top-1/2 right-3 size-5 -translate-y-1/2 animate-spin" />
            ) : (
              <ArrowRight className="text-brand-primary absolute top-1/2 right-3 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
            )}
          </Button>
        );
      })}
    </div>
  );
};

export default SolanaWalletSelector;
