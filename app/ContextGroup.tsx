'use client';

import {
  WalletProvider as CliqueWalletProvider,
  Network,
} from 'superstack-wallet-sdk';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModalManager } from '@/components/WalletConnect/ModalManager';
import utc from 'dayjs/plugin/utc';
import dayjs from 'dayjs';
import numbro from 'numbro';
import { DndContext } from '@dnd-kit/core';
import {
  WalletProvider as SolanaWalletProvider,
  ConnectionProvider as SolanaConnectionProvider,
} from '@solana/wallet-adapter-react';

import { WagmiProvider } from '@/context/wagmi';
import BigNumber from 'bignumber.js';
import { FC } from 'react';
import { HyperliquidProvider } from '@/context/hyperliquid';
import { BalanceProvider } from '@/context/balance';
import { ReferralContextProvider } from '@/context/referral';
import { SettingsProvider } from '@/context/settings';
import { WatchlistProvider } from '@/context/watchlist';
import { MiscProvider } from '@/context/misc';
import { PositionsProvider } from '@/context/positions';
import { WalletConnectProvider } from '@/components/WalletConnect/context';
import { MoonPayProviderWrapper } from '@/context/moonpay';
import dynamic from 'next/dynamic';
import { GeoBlockingProvider } from '@/context/geoblocking';
import { VaultContextProvider } from '@/context/vault';
import { WalletProvider } from '@/context/wallet';
import { APITableProvider } from './api/context/APITableContext';
import { CWIProvider } from '@/context/cwi';
import { CardDepositContextProvider } from '@/context/cardDeposit';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import {
  SolanaMobileWalletAdapter,
  createDefaultAddressSelector,
  createDefaultAuthorizationResultCache,
  createDefaultWalletNotFoundHandler,
} from '@solana-mobile/wallet-adapter-mobile'; // Newly imported MWA
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { AnnouncementsProvider } from './announcements/components/context';
import { LighterProvider } from '@/context/lighter';
import { TrackerProvider } from '@/context/tracker';
import { PostHogProvider } from '@/context/posthog';

import '@solana/wallet-adapter-react-ui/styles.css';
import { WaitlistContextProvider } from '@/context/waitlist';
import { CrossMarginProvider } from '@/context/crossMargin';
import { getBaseUrl } from '@/constants';

dayjs.extend(utc);
BigNumber.config({
  EXPONENTIAL_AT: [-1e9, 1e9],
});

const langs = numbro.languages();
Object.keys(langs).forEach((lang) => {
  if (langs?.[lang]?.abbreviations) {
    langs[lang].abbreviations = {
      billion: 'B',
      million: 'M',
      thousand: 'K',
      trillion: 'T',
    };
  }
});
const MoonPayProvider = dynamic(
  () => import('@moonpay/moonpay-react').then((mod) => mod.MoonPayProvider),
  {
    ssr: false,
    loading: () => null,
  },
);
const modalManager = new ModalManager();
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const solanaWallets = [
  new PhantomWalletAdapter(),
  new SolanaMobileWalletAdapter({
    // Add MWA for mobile direct connect
    addressSelector: createDefaultAddressSelector(),
    appIdentity: {
      name: 'Superstack', // Customize the app name to avoid displaying "Unknown app".
      uri: 'https://superstack.xyz', // Your dApp URL
      icon: '../public/logo192x192.png', // Relative path, resolved to a full URL.
    },
    authorizationResultCache: createDefaultAuthorizationResultCache(),
    cluster: 'mainnet-beta',
    onWalletNotFound: createDefaultWalletNotFoundHandler(), // Prompt the user to install the wallet if it is not found.
  }),
];

const ContextGroup: FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <PostHogProvider>
      <WagmiProvider>
        <SolanaConnectionProvider
          endpoint={process.env.NEXT_PUBLIC_SOLANA_RPC_URL!}
        >
          <SolanaWalletProvider wallets={solanaWallets}>
            <WalletModalProvider>
              <QueryClientProvider client={queryClient}>
                <CliqueWalletProvider
                  config={{
                    modalManager,
                    baseURL: getBaseUrl().walletServiceBaseUrl!,
                    solanaCluster: {
                      name: process.env.NEXT_PUBLIC_SOLANA_NAME as
                        | 'mainnet-beta'
                        | 'devnet'
                        | 'testnet',
                      rpcUrl: process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
                    },
                    ethereumNetwork: {
                      name: process.env.NEXT_PUBLIC_ETHEREUM_NAME,
                      chainId: parseInt(
                        process.env.NEXT_PUBLIC_ETHEREUM_CHAIN_ID!,
                      ),
                      rpcUrl: process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL!,
                    },
                    defaultNetwork: Network.Solana,
                  }}
                >
                  <WalletProvider>
                    <MoonPayProvider
                      apiKey={process.env.NEXT_PUBLIC_MOONPAY_API_KEY || ''}
                      debug={process.env.NEXT_PUBLIC_MOONPAY_DEBUG === 'true'}
                    >
                      <GeoBlockingProvider>
                        <WalletConnectProvider>
                          <VaultContextProvider>
                            <HyperliquidProvider>
                              <LighterProvider>
                                <BalanceProvider>
                                  <PositionsProvider>
                                    <ReferralContextProvider>
                                      <SettingsProvider>
                                        <WatchlistProvider>
                                          <MiscProvider>
                                            <MoonPayProviderWrapper>
                                              <APITableProvider>
                                                <CWIProvider>
                                                  <CardDepositContextProvider>
                                                    <DndContext>
                                                      <AnnouncementsProvider>
                                                        <WaitlistContextProvider>
                                                          <TrackerProvider>
                                                            <CrossMarginProvider>
                                                              {children}
                                                            </CrossMarginProvider>
                                                          </TrackerProvider>
                                                        </WaitlistContextProvider>
                                                      </AnnouncementsProvider>
                                                    </DndContext>
                                                  </CardDepositContextProvider>
                                                </CWIProvider>
                                              </APITableProvider>
                                            </MoonPayProviderWrapper>
                                          </MiscProvider>
                                        </WatchlistProvider>
                                      </SettingsProvider>
                                    </ReferralContextProvider>
                                  </PositionsProvider>
                                </BalanceProvider>
                              </LighterProvider>
                            </HyperliquidProvider>
                          </VaultContextProvider>
                        </WalletConnectProvider>
                      </GeoBlockingProvider>
                    </MoonPayProvider>
                  </WalletProvider>
                </CliqueWalletProvider>
              </QueryClientProvider>
            </WalletModalProvider>
          </SolanaWalletProvider>
        </SolanaConnectionProvider>
      </WagmiProvider>
    </PostHogProvider>
  );
};

export default ContextGroup;
