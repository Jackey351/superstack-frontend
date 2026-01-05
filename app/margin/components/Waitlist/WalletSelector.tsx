'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useConnect, useAccount, useDisconnect } from 'wagmi';
import type { Connector } from 'wagmi';
import type { EIP1193Provider } from 'viem';
import { ArrowRight, Loader2 } from 'lucide-react';
import IconMetamask from '@/public/icon-metamask.svg';
import IconPhantom from '@/public/icon-phantom.svg';
import IconRabby from '@/public/icon-rabby.svg';
import IconOKX from '@/public/icon-okx-wallet.svg';
import IconCoinbase from '@/public/icon-coinbase.svg';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getEvmChainId } from '@/components/DepositModal/use-deposit/utils';
import { useSelectedChain } from '@/components/DepositModal/store';

export type EvmWalletType = 'metamask' | 'rabby' | 'okx' | 'coinbase';

export interface WalletOptionConfig {
  id: string;
  type: EvmWalletType;
  name: string;
  icon: React.ReactNode;
  notInstalled: boolean;
  connector?: Connector;
  fallbackConnector?: Connector;
}

export interface EvmWalletSelectorProps {
  className?: string;
  disabled?: boolean;
  /** Invoked before attempting to connect to the selected wallet. */
  onSelect?: (walletType: EvmWalletType) => void;
  /** Invoked after a wallet has connected and an address is available. */
  onConnectSuccess?: (payload: {
    walletType: EvmWalletType;
    address: string;
  }) => void;
  /** Invoked when the wallet connection fails. */
  onConnectError?: (payload: {
    walletType: EvmWalletType;
    error: unknown;
  }) => void;
}

type ProviderWithAccounts = EIP1193Provider & {
  accounts?: readonly string[] | string[];
  selectedAddress?: string | null;
};

export type InjectedFlagsWindow = Window & {
  ethereum?: {
    isMetaMask?: boolean;
    isOkxWallet?: boolean;
    isRabby?: boolean;
    isCoinbaseWallet?: boolean;
    providers?: unknown[];
  };
  okxwallet?: unknown;
  coinbaseWalletExtension?: unknown;
};

const asProviderWithAccounts = (
  provider: unknown,
): ProviderWithAccounts | undefined => {
  if (!provider || typeof provider !== 'object') {
    return undefined;
  }
  const candidate = provider as ProviderWithAccounts;
  return typeof candidate.request === 'function' ? candidate : undefined;
};

// TODO: wire this shared selector into the login experience.
export const EvmWalletSelector = ({
  className,
  disabled,
  onSelect,
  onConnectSuccess,
  onConnectError,
}: EvmWalletSelectorProps) => {
  const t = useTranslations();
  const { connectors, connectAsync } = useConnect();
  const { address: evmAddress } = useAccount();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { disconnectAsync } = useDisconnect();
  const [selectedChain] = useSelectedChain();

  const evmChainId = useMemo(() => {
    return getEvmChainId(selectedChain);
  }, [selectedChain]);

  const browserWindow: InjectedFlagsWindow | undefined =
    typeof window !== 'undefined' ? (window as InjectedFlagsWindow) : undefined;
  const ethereum = browserWindow?.ethereum;

  const phantomConnector = useMemo(
    () => connectors.find((item) => item.name === 'Phantom'),
    [connectors],
  );
  const metaMaskConnector = useMemo(
    () => connectors.find((item) => item.name === 'MetaMask'),
    [connectors],
  );
  const injectedConnector = useMemo(
    () => connectors.find((item) => item.id === 'injected'),
    [connectors],
  );
  const okxConnector = useMemo(
    () => connectors.find((item) => item.id === 'okxWallet'),
    [connectors],
  );
  const rabbyConnector = useMemo(
    () => connectors.find((item) => item.id === 'rabby'),
    [connectors],
  );
  const coinbaseConnector = useMemo(
    () => connectors.find((item) => item.id === 'coinbaseWallet'),
    [connectors],
  );
  const hasMetaMask = Boolean(metaMaskConnector?.ready || ethereum?.isMetaMask);
  const hasRabby = Boolean(rabbyConnector?.ready || ethereum?.isRabby);
  const hasOkx = Boolean(
    okxConnector?.ready || browserWindow?.okxwallet || ethereum?.isOkxWallet,
  );
  const hasCoinbase = Boolean(
    coinbaseConnector?.ready ||
      browserWindow?.coinbaseWalletExtension ||
      ethereum?.isCoinbaseWallet,
  );

  const walletOptions = useMemo<WalletOptionConfig[]>(
    () =>
      [
        {
          id: 'phantom',
          type: 'phantom' as EvmWalletType,
          name: 'Phantom',
          icon: <IconPhantom className="size-5 rounded-full" />,
          notInstalled: !hasMetaMask,
          connector: phantomConnector ?? injectedConnector,
          fallbackConnector: injectedConnector,
        },
        {
          id: 'metamask',
          type: 'metamask' as EvmWalletType,
          name: 'Metamask',
          icon: <IconMetamask className="size-5 rounded-full" />,
          notInstalled: !hasMetaMask,
          connector: metaMaskConnector ?? injectedConnector,
          fallbackConnector: injectedConnector,
        },
        {
          id: 'rabby',
          type: 'rabby' as EvmWalletType,
          name: 'Rabby',
          icon: <IconRabby className="size-5 rounded-full" />,
          notInstalled: !hasRabby,
          connector: rabbyConnector ?? injectedConnector,
          fallbackConnector: injectedConnector,
        },
        {
          id: 'okx',
          type: 'okx' as EvmWalletType,
          name: t('OKX Wallet'),
          icon: <IconOKX className="size-5 rounded-full" />,
          notInstalled: !hasOkx,
          connector: okxConnector ?? injectedConnector,
          fallbackConnector: injectedConnector,
        },
        {
          id: 'coinbase',
          type: 'coinbase' as EvmWalletType,
          name: 'Coinbase Wallet',
          icon: <IconCoinbase className="size-5 rounded-full" />,
          notInstalled: !hasCoinbase,
          connector: coinbaseConnector ?? injectedConnector,
          fallbackConnector: injectedConnector,
        },
      ].sort((a, b) => (a.notInstalled ? 1 : 0) - (b.notInstalled ? 1 : 0)),
    [
      coinbaseConnector,
      hasCoinbase,
      hasMetaMask,
      hasOkx,
      hasRabby,
      injectedConnector,
      metaMaskConnector,
      okxConnector,
      phantomConnector,
      rabbyConnector,
      t,
    ],
  );

  const handleConnect = useCallback(
    async (
      optionId: string,
      walletName: string,
      walletType: EvmWalletType,
      connector?: Connector,
      fallbackConnector?: Connector,
    ) => {
      try {
        setLoadingId(optionId);

        if (!connector && !fallbackConnector) {
          toast.warning(`${walletName} wallet not found`);
          return;
        }

        const activeConnector = connector ?? fallbackConnector;

        if (!activeConnector) {
          toast.warning(`${walletName} wallet not found`);
          return;
        }

        onSelect?.(walletType);

        await disconnectAsync();

        const result = await connectAsync({
          connector: activeConnector,
          chainId: evmChainId,
        });
        const resultAccounts = result.accounts ?? [];
        let nextAddress: string | undefined = resultAccounts[0] ?? evmAddress;

        if (!nextAddress && activeConnector.getProvider) {
          try {
            const provider = asProviderWithAccounts(
              await activeConnector.getProvider(),
            );
            const preAccounts =
              provider?.accounts ??
              (provider?.selectedAddress
                ? [provider.selectedAddress]
                : undefined);
            if (preAccounts?.length) {
              nextAddress = preAccounts[0] ?? nextAddress;
            } else if (provider) {
              const requestedAccounts = await provider.request({
                method: 'eth_requestAccounts',
              });
              if (
                Array.isArray(requestedAccounts) &&
                requestedAccounts.length
              ) {
                const requested = requestedAccounts[0];
                nextAddress =
                  typeof requested === 'string' ? requested : String(requested);
              }
            }
          } catch (providerError) {
            console.error(
              'Failed to fetch accounts from provider:',
              providerError,
            );
          }
        }

        if (nextAddress) {
          onConnectSuccess?.({ walletType, address: nextAddress });
        } else {
          toast.error(
            'Wallet connected but no address returned. Please unlock your wallet and try again.',
          );
          onConnectError?.({
            walletType,
            error: new Error('Wallet connected without address'),
          });
        }
      } catch (error) {
        console.error(`Failed to connect to ${walletName}:`, error);
        // toast.error(`Failed to connect to ${walletName}`); //duplicate toast
        onConnectError?.({ walletType, error });
      } finally {
        setLoadingId(null);
      }
    },
    [
      connectAsync,
      disconnectAsync,
      evmAddress,
      evmChainId,
      onConnectError,
      onConnectSuccess,
      onSelect,
    ],
  );

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {walletOptions.map((option) => (
        <Button
          key={option.id}
          variant="ghost"
          className={cn(
            'group bg-white-300 border-white-100 relative flex h-12 w-full items-center justify-between rounded-lg border px-3 hover:bg-white/8',
            option.notInstalled && 'opacity-50',
          )}
          disabled={disabled || loadingId !== null}
          onClick={() => {
            if (disabled || loadingId) {
              return;
            }
            if (option.notInstalled) {
              toast.warning(`${option.name} wallet not found`);
              return;
            }
            void handleConnect(
              option.id,
              option.name,
              option.type,
              option.connector,
              option.fallbackConnector,
            );
          }}
        >
          <div className="flex items-center gap-3">
            {option.icon}
            <span className="text-base text-slate-50">{option.name}</span>
          </div>
          {option.notInstalled ? (
            <span className="text-xs text-slate-500">{t('Not Installed')}</span>
          ) : loadingId === option.id ? (
            <Loader2 className="text-brand-primary absolute top-1/2 right-3 size-5 -translate-y-1/2 animate-spin" />
          ) : (
            <ArrowRight className="text-brand-primary absolute top-1/2 right-3 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
          )}
        </Button>
      ))}
    </div>
  );
};

export default EvmWalletSelector;
