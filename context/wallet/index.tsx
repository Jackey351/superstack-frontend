import {
  createContext,
  FC,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Network,
  useActiveWallet as useSuperstackWalletActiveWallet,
} from 'superstack-wallet-sdk';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  QueryObserverResult,
  RefetchOptions,
  useQuery,
} from '@tanstack/react-query';
import { SubAccountsResponse } from '@nktkas/hyperliquid';
import { requestSession, SessionResponse } from '@/api/telegram';
import { accessTokenAtom } from '../referral';
import { atom, useSetAtom, useAtom } from 'jotai';
import { useQueryUserLeadingVaults } from '../vault/hyperliquid/hooks/useQueryUserLeadingVaults';
import { useWallet } from 'superstack-wallet-sdk';

export interface ActiveWalletInfo {
  userId: string | null;
  solanaAddress: string;
  forwardSolanaAddress: string | null;
  ethereumAddress: `0x${string}`;
  ethereumMainAddress: `0x${string}`;
  isHyperliquidVaultEthereumAddress: boolean;
  isHyperliquidSubAccountEthereumAddress: boolean;
  isHyperliquidMainEthereumAddress: boolean;
}
type RefetchHyperliquidSubAccountsResponse = QueryObserverResult<
  | {
      name: string;
      subAccountUser: `0x${string}`;
      master: `0x${string}`;
      clearinghouseState: {
        marginSummary: {
          accountValue: string;
          totalNtlPos: string;
          totalRawUsd: string;
          totalMarginUsed: string;
        };
        crossMarginSummary: {
          accountValue: string;
          totalNtlPos: string;
          totalRawUsd: string;
          totalMarginUsed: string;
        };
        crossMaintenanceMarginUsed: string;
        withdrawable: string;
        assetPositions: {
          type: 'oneWay';
          position: {
            coin: string;
            szi: string;
            leverage:
              | {
                  type: 'isolated';
                  value: number;
                  rawUsd: string;
                }
              | {
                  type: 'cross';
                  value: number;
                };
            entryPx: string;
            positionValue: string;
            unrealizedPnl: string;
            returnOnEquity: string;
            liquidationPx: string | null;
            marginUsed: string;
            maxLeverage: number;
            cumFunding: {
              allTime: string;
              sinceOpen: string;
              sinceChange: string;
            };
          };
        }[];
        time: number;
      };
      spotState: {
        balances: {
          coin: string;
          token: number;
          total: string;
          hold: string;
          entryNtl: string;
        }[];
        evmEscrows?:
          | {
              coin: string;
              token: number;
              total: string;
            }[]
          | undefined;
      };
    }[]
  | null,
  Error
>;
export interface WalletContext {
  wallet?: ActiveWalletInfo;
  setWallet: (wallet: { ethereumAddress: string }) => void;
  hyperliquidSubAccounts: NonNullable<SubAccountsResponse>;
  refetchHyperliquidSubAccounts: (
    options?: RefetchOptions,
  ) => Promise<RefetchHyperliquidSubAccountsResponse>;
  refetchSession: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<SessionResponse, Error>>;
}

export const activeWalletAtom = atom<WalletContext['wallet']>();

export const WalletContext = createContext<WalletContext>({
  wallet: undefined,
  setWallet: () => {},
  hyperliquidSubAccounts: [],
  refetchHyperliquidSubAccounts: async () =>
    ({}) as RefetchHyperliquidSubAccountsResponse,
  refetchSession: async () =>
    ({}) as QueryObserverResult<SessionResponse, Error>,
});

export const WalletProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet: superstackWallet } = useSuperstackWalletActiveWallet();
  const { walletInfo } = useWallet();
  const [wallet, setWallet] = useState<WalletContext['wallet']>();
  const [currentMainAccount, setCurrentMainAccount] = useState<
    string | undefined
  >();
  const [, setAccessToken] = useAtom(accessTokenAtom);
  const setActiveWallet = useSetAtom(activeWalletAtom);

  const { data: session, refetch: refetchSession } = useQuery({
    queryKey: ['session'],
    queryFn: () => requestSession(),
    enabled: !!wallet?.solanaAddress,
  });

  useEffect(() => {
    if (session?.access_token) {
      setAccessToken(session.access_token);
    }
  }, [session, setAccessToken]);

  const {
    data: hyperliquidSubAccounts,
    status: hyperliquidSubAccountsStatus,
    refetch: refetchHyperliquidSubAccounts,
  } = useQuery({
    queryKey: [
      'sub-accounts-list',
      { user: (currentMainAccount ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.subAccounts(params),
    enabled: !!currentMainAccount,
  });

  const { data: userLeadingVaults = [], status: userLeadingVaultsStatus } =
    useQueryUserLeadingVaults(currentMainAccount);

  const handleRefetchHyperliquidSubAccounts = useCallback(() => {
    return new Promise<RefetchHyperliquidSubAccountsResponse>((resolve) => {
      setTimeout(async () => {
        const res = await refetchHyperliquidSubAccounts();
        resolve(res);
      }, 2000);
    });
  }, [refetchHyperliquidSubAccounts]);

  const handleSetWallet = useCallback(
    (newWallet: { ethereumAddress: string }) => {
      console.log('newWallet: ', newWallet);
      setWallet((prev) => {
        if (!prev) {
          throw new Error('Wallet is not initialized');
        }
        let isHyperliquidVaultEthereumAddress =
          prev.isHyperliquidVaultEthereumAddress;
        let isHyperliquidSubAccountEthereumAddress =
          prev.isHyperliquidSubAccountEthereumAddress;
        let isHyperliquidMainEthereumAddress =
          prev.isHyperliquidMainEthereumAddress;
        let ethereumAddress = prev.ethereumAddress;
        if ('ethereumAddress' in newWallet) {
          ethereumAddress = newWallet.ethereumAddress as `0x${string}`;
          const maybeMainAccount = walletInfo?.wallets.find(
            (w) => w.address.toLowerCase() === ethereumAddress.toLowerCase(),
          );
          if (
            maybeMainAccount &&
            maybeMainAccount.network === Network.Ethereum &&
            (maybeMainAccount.wallet_set === 'Main' ||
              maybeMainAccount.wallet_set.startsWith('Secondary-')) &&
            maybeMainAccount.is_enabled
          ) {
            isHyperliquidMainEthereumAddress = true;
            isHyperliquidSubAccountEthereumAddress = false;
            isHyperliquidVaultEthereumAddress = false;
            setCurrentMainAccount(maybeMainAccount.address);
          } else if (
            userLeadingVaults.some(
              (vault) => vault.address === newWallet.ethereumAddress,
            )
          ) {
            isHyperliquidVaultEthereumAddress = true;
            isHyperliquidSubAccountEthereumAddress = false;
            isHyperliquidMainEthereumAddress = false;
          } else if (
            hyperliquidSubAccounts?.some(
              (subAccount) =>
                subAccount.subAccountUser === newWallet.ethereumAddress,
            )
          ) {
            isHyperliquidVaultEthereumAddress = false;
            isHyperliquidSubAccountEthereumAddress = true;
            isHyperliquidMainEthereumAddress = false;
          } else {
            isHyperliquidVaultEthereumAddress = false;
            isHyperliquidSubAccountEthereumAddress = false;
            isHyperliquidMainEthereumAddress = true;
          }
        }
        return {
          ...prev,
          ethereumAddress,
          isHyperliquidVaultEthereumAddress,
          isHyperliquidSubAccountEthereumAddress,
          isHyperliquidMainEthereumAddress,
        } as ActiveWalletInfo;
      });
    },
    [hyperliquidSubAccounts, userLeadingVaults, walletInfo?.wallets],
  );
  useEffect(() => {
    if (!wallet?.ethereumAddress || !window) return;
    window.localStorage.setItem(
      'initialHLWalletType',
      JSON.stringify({ ethereumAddress: wallet.ethereumAddress }),
    );
  }, [wallet?.ethereumAddress]);
  useEffect(() => {
    if (!currentMainAccount || !superstackWallet?.id) {
      setWallet(undefined);
      setCurrentMainAccount(undefined);
      return;
    }
    localStorage.setItem('userId', superstackWallet.id);
    const superstackWalletEthereumAddress = currentMainAccount;
    const ethereumMainMainAccount = walletInfo?.wallets.find(
      (w) => w.address.toLowerCase() === currentMainAccount.toLowerCase(),
    );
    const solanaMainAccount = walletInfo?.wallets.find(
      (w) =>
        w.account_index === ethereumMainMainAccount?.account_index &&
        w.network === Network.Solana,
    );
    if (!ethereumMainMainAccount?.address || !solanaMainAccount?.address) {
      setWallet(undefined);
      setCurrentMainAccount(undefined);
      return;
    }
    const forwardSolanaAddress = walletInfo?.wallets.find(
      (w) =>
        w.account_index === ethereumMainMainAccount.account_index &&
        (w.wallet_set.startsWith('Forward-') ||
          w.wallet_set.startsWith('SecondaryForward-')),
    )?.address;
    // const superstackWalletEthereumAddress =
    //   '0x75ccc6a7c12704c050b19fb79da0bbd7a00cc3d3';
    const newWallet: ActiveWalletInfo = {
      userId: superstackWallet.id,
      solanaAddress: solanaMainAccount.address,
      forwardSolanaAddress: forwardSolanaAddress ?? '',
      ethereumAddress: '' as `0x${string}`,
      ethereumMainAddress: '' as `0x${string}`,
      isHyperliquidVaultEthereumAddress: false,
      isHyperliquidSubAccountEthereumAddress: false,
      isHyperliquidMainEthereumAddress: true,
    };
    let initialHLWalletType: { ethereumAddress: string } | undefined;
    try {
      initialHLWalletType = JSON.parse(
        window.localStorage.getItem('initialHLWalletType') ?? '{}',
      );
    } catch {}

    if (
      userLeadingVaultsStatus !== 'success' ||
      hyperliquidSubAccountsStatus !== 'success'
    ) {
      return;
    }
    const isVaultAddressValid = userLeadingVaults.some(
      (vault) => vault.address === initialHLWalletType?.ethereumAddress,
    );
    const isSubAccountAddressValid = hyperliquidSubAccounts?.some(
      (subAccount) =>
        subAccount.subAccountUser === initialHLWalletType?.ethereumAddress,
    );
    if (isVaultAddressValid) {
      newWallet.ethereumAddress = initialHLWalletType!
        .ethereumAddress as `0x${string}`;
      newWallet.ethereumMainAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.isHyperliquidVaultEthereumAddress = true;
      newWallet.isHyperliquidSubAccountEthereumAddress = false;
      newWallet.isHyperliquidMainEthereumAddress = false;
    } else if (isSubAccountAddressValid) {
      newWallet.ethereumAddress = initialHLWalletType!
        .ethereumAddress as `0x${string}`;
      newWallet.ethereumMainAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.isHyperliquidVaultEthereumAddress = false;
      newWallet.isHyperliquidSubAccountEthereumAddress = true;
      newWallet.isHyperliquidMainEthereumAddress = false;
    } else {
      newWallet.ethereumAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.ethereumMainAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.isHyperliquidVaultEthereumAddress = false;
      newWallet.isHyperliquidSubAccountEthereumAddress = false;
      newWallet.isHyperliquidMainEthereumAddress = true;
    }
    setWallet(newWallet);
  }, [
    currentMainAccount,
    hyperliquidSubAccounts,
    hyperliquidSubAccountsStatus,
    superstackWallet?.id,
    userLeadingVaults,
    userLeadingVaultsStatus,
    walletInfo?.wallets,
  ]);
  useEffect(() => {
    setActiveWallet(wallet);
  }, [wallet, setActiveWallet]);
  useEffect(() => {
    if (!currentMainAccount && superstackWallet?.ethereumAddress) {
      setCurrentMainAccount(superstackWallet?.ethereumAddress);
    }
  }, [superstackWallet?.ethereumAddress, currentMainAccount]);

  const values = useMemo(() => {
    return {
      wallet,
      setWallet: handleSetWallet,
      hyperliquidSubAccounts: hyperliquidSubAccounts ?? [],
      refetchHyperliquidSubAccounts: handleRefetchHyperliquidSubAccounts,
      refetchSession,
    };
  }, [
    wallet,
    handleSetWallet,
    hyperliquidSubAccounts,
    handleRefetchHyperliquidSubAccounts,
    refetchSession,
  ]);

  return (
    <WalletContext.Provider value={values}>{children}</WalletContext.Provider>
  );
};

export const useActiveWallet = () => {
  return useContext(WalletContext);
};
