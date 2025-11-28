import { http, createConfig } from 'wagmi';
import type { EIP1193Provider } from 'viem';
import { defineChain } from 'viem';
import { metaMask, injected, walletConnect } from 'wagmi/connectors';
import { WagmiProvider as WagmiProviderBase } from 'wagmi';
import { arbitrum, base, bsc, mainnet } from 'wagmi/chains';

export const hyperEvmMainnet = defineChain({
  id: 999,
  name: 'HyperEVM',
  network: 'hyperevm',
  nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
  },
  blockExplorers: {
    default: {
      name: 'HyperEVM Explorer',
      url: 'https://hyperevmscan.io/',
    },
  },
});

type FlaggedProvider = EIP1193Provider & {
  isOkxWallet?: boolean;
  isRabby?: boolean;
  providers?: FlaggedProvider[];
};

type ProviderContainer = {
  evm?: unknown;
  providers?: unknown;
  [key: string]: unknown;
};

type ConnectorAwareWindow = globalThis.Window & {
  okxwallet?: ProviderContainer & { ethereum?: unknown };
  rabby?: { ethereum?: unknown };
  ethereum?: FlaggedProvider & { providers?: FlaggedProvider[] };
  coinbaseWalletExtension?: unknown;
};

const asFlaggedProvider = (candidate: unknown): FlaggedProvider | undefined => {
  if (!candidate || typeof candidate !== 'object') {
    return undefined;
  }
  const maybeProvider = candidate as FlaggedProvider;
  return typeof maybeProvider.request === 'function'
    ? maybeProvider
    : undefined;
};

const withFlag = <Key extends 'isOkxWallet' | 'isRabby'>(
  providers: FlaggedProvider[] | undefined,
  flag: Key,
): FlaggedProvider[] => {
  if (!providers?.length) {
    return [];
  }
  return providers.filter((provider) => Boolean(provider?.[flag]));
};

const resolveOkxProvider = (
  win: ConnectorAwareWindow | undefined,
): EIP1193Provider | undefined => {
  if (!win) {
    return undefined;
  }

  const candidates: FlaggedProvider[] = [];

  const rootOkx = asFlaggedProvider(win.okxwallet as unknown);
  if (rootOkx) {
    candidates.push(rootOkx);
  }

  const okxEthereum = asFlaggedProvider(win.okxwallet?.ethereum);
  if (okxEthereum) {
    candidates.push(okxEthereum);
  }

  const ethereumProviders = win.ethereum?.providers;
  if (Array.isArray(ethereumProviders)) {
    candidates.push(...withFlag(ethereumProviders, 'isOkxWallet'));
  }

  if (win.ethereum?.isOkxWallet) {
    candidates.push(win.ethereum);
  }

  const okxContainer = win.okxwallet;
  if (Array.isArray(okxContainer?.providers)) {
    const nestedProviders = okxContainer.providers
      .map((provider) => asFlaggedProvider(provider))
      .filter((provider): provider is FlaggedProvider => Boolean(provider));
    candidates.push(
      ...withFlag(nestedProviders, 'isOkxWallet'),
      ...nestedProviders.filter((provider) => !provider.isOkxWallet),
    );
  } else if (okxContainer?.providers) {
    const providerRecord = okxContainer.providers as ProviderContainer;
    const evmProvider = asFlaggedProvider(providerRecord.evm);
    if (evmProvider) {
      candidates.push(evmProvider);
    }
    if (
      providerRecord.providers &&
      typeof providerRecord.providers === 'object'
    ) {
      const recordValues = Object.values(providerRecord.providers)
        .map((provider) => asFlaggedProvider(provider))
        .filter((provider): provider is FlaggedProvider => Boolean(provider));
      candidates.push(...recordValues);
    }
  }

  return candidates.find((provider) => Boolean(provider));
};

const resolveRabbyProvider = (
  win: ConnectorAwareWindow | undefined,
): EIP1193Provider | undefined => {
  if (!win) {
    return undefined;
  }

  const candidates: FlaggedProvider[] = [];

  const rootRabby = asFlaggedProvider(win.rabby as unknown);
  if (rootRabby) {
    candidates.push(rootRabby);
  }

  const rabbyEthereum = asFlaggedProvider(win.rabby?.ethereum);
  if (rabbyEthereum) {
    candidates.push(rabbyEthereum);
  }

  const ethereumProviders = win.ethereum?.providers;
  if (Array.isArray(ethereumProviders)) {
    candidates.push(...withFlag(ethereumProviders, 'isRabby'));
  }

  if (win.ethereum?.isRabby) {
    candidates.push(win.ethereum);
  }

  return candidates.find((provider) => Boolean(provider));
};

const okxConnector = injected({
  target: () => ({
    id: 'okxWallet',
    name: 'OKX Wallet',
    provider(window) {
      return resolveOkxProvider(window as ConnectorAwareWindow | undefined);
    },
  }),
});

const rabbyConnector = injected({
  target: () => ({
    id: 'rabby',
    name: 'Rabby Wallet',
    provider(window) {
      return resolveRabbyProvider(window as ConnectorAwareWindow | undefined);
    },
  }),
});

const coinbaseConnector = injected({
  target: 'coinbaseWallet',
});

export const wagmiConfig = createConfig({
  chains: [hyperEvmMainnet, arbitrum, base, bsc, mainnet],
  connectors: [
    injected(),
    metaMask(),
    okxConnector,
    rabbyConnector,
    coinbaseConnector,
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID!,
    }),
  ],
  transports: {
    [hyperEvmMainnet.id]: http(),
    [arbitrum.id]: http(),
    [base.id]: http(),
    [bsc.id]: http(),
    [mainnet.id]: http(),
  },
});

export const WagmiProvider = ({ children }: { children: React.ReactNode }) => {
  return <WagmiProviderBase config={wagmiConfig}>{children}</WagmiProviderBase>;
};
