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
  useConnect,
  useWallet,
  useWalletStatus,
  WalletClient,
  WalletInfo,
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

export interface ActiveWalletInfo {
  userId: string | null;
  accountName: string;
  rootEthereumAddress: `0x${string}`;
  rootSolanaAddress: string;
  solanaAddress: string;
  forwardSolanaAddress: string | null;
  forwardEthereumAddress: string | null;
  ethereumAddress: `0x${string}`;
  ethereumMainAddress: `0x${string}`;
  isSuperstackRootEthereumAddress: boolean;
  isSuperstackSubAccountEthereumAddress: boolean;
  isHyperliquidVaultEthereumAddress: boolean;
  isHyperliquidSubAccountEthereumAddress: boolean;
  isHyperliquidMainEthereumAddress: boolean;
  walletInfo: WalletInfo | null;
  walletAPI: WalletClient | null;
  accountIndex: number;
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
  walletInfo: WalletInfo | null;
  setWallet: (wallet: { ethereumAddress: string }) => void;
  hyperliquidSubAccounts: NonNullable<SubAccountsResponse>;
  refetchHyperliquidSubAccounts: (
    options?: RefetchOptions,
  ) => Promise<RefetchHyperliquidSubAccountsResponse>;
  refetchSession: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<SessionResponse, Error>>;
  isInitialized: boolean;
  connect: (hideLoginModal?: boolean) => void;
  disconnect: () => void;
  isConnecting: boolean;
}

export const activeWalletAtom = atom<WalletContext['wallet']>();

export const WalletContext = createContext<WalletContext>({
  wallet: undefined,
  walletInfo: null,
  setWallet: () => {},
  hyperliquidSubAccounts: [],
  refetchHyperliquidSubAccounts: async () =>
    ({}) as RefetchHyperliquidSubAccountsResponse,
  refetchSession: async () =>
    ({}) as QueryObserverResult<SessionResponse, Error>,
  isInitialized: false,
  connect: () => {},
  disconnect: () => {},
  isConnecting: false,
});

export const WalletProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { walletInfo, wallet: walletAPI } = useWallet();
  const { isInitialized: isSDKInitialized } = useWalletStatus();
  const { connect, disconnect, isConnecting } = useConnect();
  const [isInitialized, setIsInitialized] = useState(false);
  const [wallet, setWallet] = useState<WalletContext['wallet']>();
  const [currentMainAccount, setCurrentMainAccount] = useState<
    string | undefined
  >('');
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

  const superstackEthereumRootAccount = useMemo(
    () =>
      walletInfo?.wallets.find(
        (w) =>
          w.account_index === 0 &&
          w.network === Network.Ethereum &&
          w.wallet_set === 'Main',
      ),
    [walletInfo?.wallets],
  );
  const superstackEthereumSubAccountList = useMemo(
    () =>
      walletInfo?.wallets.filter(
        (w) =>
          w.account_index !== 0 &&
          w.network === Network.Ethereum &&
          w.wallet_set.startsWith('Secondary-'),
      ) ?? [],
    [walletInfo?.wallets],
  );

  const handleRefetchHyperliquidSubAccounts = useCallback(() => {
    return new Promise<RefetchHyperliquidSubAccountsResponse>((resolve) => {
      setTimeout(async () => {
        const res = await refetchHyperliquidSubAccounts();
        resolve(res);
      }, 1500);
    });
  }, [refetchHyperliquidSubAccounts]);

  const handleSetWallet = useCallback(
    (newWallet: { ethereumAddress: string }) => {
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
        let accountName = '';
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
            if (maybeMainAccount.account_index === 0) {
              accountName = walletInfo?.account_info?.name ?? 'Main';
            } else {
              accountName =
                walletInfo?.account_info?.sub_accounts.find(
                  (w) => w.account_index === maybeMainAccount.account_index,
                )?.name ?? '';
            }
          } else if (
            userLeadingVaults.some(
              (vault) => vault.address === newWallet.ethereumAddress,
            )
          ) {
            isHyperliquidVaultEthereumAddress = true;
            isHyperliquidSubAccountEthereumAddress = false;
            isHyperliquidMainEthereumAddress = false;
            accountName =
              userLeadingVaults.find(
                (vault) => vault.address === newWallet.ethereumAddress,
              )?.name ?? '';
          } else if (
            hyperliquidSubAccounts?.some(
              (subAccount) =>
                subAccount.subAccountUser === newWallet.ethereumAddress,
            )
          ) {
            isHyperliquidVaultEthereumAddress = false;
            isHyperliquidSubAccountEthereumAddress = true;
            isHyperliquidMainEthereumAddress = false;
            accountName =
              hyperliquidSubAccounts.find(
                (subAccount) =>
                  subAccount.subAccountUser === newWallet.ethereumAddress,
              )?.name ?? '';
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
          isSuperstackRootEthereumAddress:
            superstackEthereumRootAccount?.address === ethereumAddress,
          isSuperstackSubAccountEthereumAddress:
            superstackEthereumSubAccountList.some(
              (w) => w.address === ethereumAddress,
            ),
          accountName,
        };
      });
    },
    [
      hyperliquidSubAccounts,
      superstackEthereumRootAccount?.address,
      superstackEthereumSubAccountList,
      userLeadingVaults,
      walletInfo?.wallets,
      walletInfo?.account_info?.name,
      walletInfo?.account_info?.sub_accounts,
    ],
  );
  useEffect(() => {
    if (!wallet?.ethereumAddress || !window) return;
    window.localStorage.setItem(
      'initialHLWalletType',
      JSON.stringify({ ethereumAddress: wallet.ethereumAddress }),
    );
  }, [wallet?.ethereumAddress]);
  useEffect(() => {
    if (!isSDKInitialized) return;
    if (walletInfo) {
      if (!currentMainAccount) {
        setCurrentMainAccount(
          walletInfo.wallets.find(
            (w) =>
              w.account_index === 0 &&
              w.network === Network.Ethereum &&
              w.wallet_set === 'Main',
          )?.address,
        );
      }
    } else {
      setCurrentMainAccount(undefined);
    }
  }, [currentMainAccount, walletInfo, isSDKInitialized]);
  useEffect(() => {
    if (!isSDKInitialized || currentMainAccount === '') return;
    if (
      userLeadingVaultsStatus !== 'success' ||
      hyperliquidSubAccountsStatus !== 'success'
    ) {
      return;
    }
    setIsInitialized(true);
    if (!walletInfo?.id) {
      setWallet(undefined);
      return;
    }
    localStorage.setItem('userId', walletInfo.id);
    const superstackWalletEthereumAddress = currentMainAccount;
    // const superstackWalletEthereumAddress =
    // '0xdb2ca1bc72336b66d4c5889cc90d48723364efc5';

    const solanaRootAccount = walletInfo?.wallets.find(
      (w) =>
        w.account_index === 0 &&
        w.network === Network.Solana &&
        w.wallet_set === 'Main',
    );
    const ethereumMainAccount = walletInfo?.wallets.find(
      (w) => w.address.toLowerCase() === currentMainAccount?.toLowerCase(),
    );
    const solanaMainAccount = walletInfo?.wallets.find(
      (w) =>
        w.account_index === ethereumMainAccount?.account_index &&
        w.network === Network.Solana,
    );
    if (!ethereumMainAccount?.address || !solanaMainAccount?.address) {
      setWallet(undefined);
      return;
    }
    const forwardSolanaAddress = walletInfo?.wallets.find(
      (w) =>
        w.account_index === ethereumMainAccount.account_index &&
        w.network === Network.Solana &&
        (w.wallet_set.startsWith('Forward-') ||
          w.wallet_set.startsWith('SecondaryForward-')),
    )?.address;
    const forwardEthereumAddress = walletInfo?.wallets.find(
      (w) =>
        w.account_index === ethereumMainAccount.account_index &&
        w.network === Network.Ethereum &&
        (w.wallet_set.startsWith('Forward-') ||
          w.wallet_set.startsWith('SecondaryForward-')),
    )?.address;

    const newWallet: ActiveWalletInfo = {
      userId: walletInfo.id,
      rootEthereumAddress:
        superstackEthereumRootAccount?.address as `0x${string}`,
      rootSolanaAddress: solanaRootAccount?.address ?? '',
      solanaAddress: solanaMainAccount.address,
      forwardSolanaAddress: forwardSolanaAddress ?? '',
      forwardEthereumAddress: forwardEthereumAddress ?? '',
      ethereumAddress: '' as `0x${string}`,
      ethereumMainAddress: '' as `0x${string}`,
      isSuperstackRootEthereumAddress: false,
      isSuperstackSubAccountEthereumAddress: false,
      isHyperliquidVaultEthereumAddress: false,
      isHyperliquidSubAccountEthereumAddress: false,
      isHyperliquidMainEthereumAddress: true,
      walletInfo: walletInfo ?? null,
      walletAPI: walletAPI ?? null,
      accountIndex: ethereumMainAccount.account_index,
      accountName: '',
    };
    let initialHLWalletType: { ethereumAddress: string } | undefined;
    try {
      initialHLWalletType = JSON.parse(
        window.localStorage.getItem('initialHLWalletType') ?? '{}',
      );
    } catch {}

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
      newWallet.accountName =
        userLeadingVaults.find(
          (vault) => vault.address === initialHLWalletType?.ethereumAddress,
        )?.name ?? '';
    } else if (isSubAccountAddressValid) {
      newWallet.ethereumAddress = initialHLWalletType!
        .ethereumAddress as `0x${string}`;
      newWallet.ethereumMainAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.isHyperliquidVaultEthereumAddress = false;
      newWallet.isHyperliquidSubAccountEthereumAddress = true;
      newWallet.isHyperliquidMainEthereumAddress = false;
      newWallet.accountName =
        hyperliquidSubAccounts?.find(
          (subAccount) =>
            subAccount.subAccountUser === initialHLWalletType?.ethereumAddress,
        )?.name ?? '';
    } else {
      newWallet.ethereumAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.ethereumMainAddress =
        superstackWalletEthereumAddress as `0x${string}`;
      newWallet.isHyperliquidVaultEthereumAddress = false;
      newWallet.isHyperliquidSubAccountEthereumAddress = false;
      newWallet.isHyperliquidMainEthereumAddress = true;
      newWallet.isSuperstackRootEthereumAddress =
        superstackEthereumRootAccount?.address === newWallet.ethereumAddress;
      newWallet.isSuperstackSubAccountEthereumAddress =
        superstackEthereumSubAccountList.some(
          (w) => w.address === newWallet.ethereumAddress,
        );
      if (newWallet.isSuperstackRootEthereumAddress) {
        newWallet.accountName = walletInfo?.account_info?.name ?? 'Main';
      } else {
        newWallet.accountName =
          walletInfo?.account_info?.sub_accounts.find(
            (w) => w.account_index === newWallet.accountIndex,
          )?.name ?? '';
      }
    }

    setWallet(newWallet);
  }, [
    currentMainAccount,
    hyperliquidSubAccounts,
    hyperliquidSubAccountsStatus,
    isSDKInitialized,
    superstackEthereumRootAccount?.address,
    superstackEthereumSubAccountList,
    userLeadingVaults,
    userLeadingVaultsStatus,
    walletAPI,
    walletInfo,
  ]);
  useEffect(() => {
    setActiveWallet(wallet);
  }, [wallet, setActiveWallet]);

  const values = useMemo(() => {
    return {
      wallet,
      walletInfo: walletInfo ?? null,
      setWallet: handleSetWallet,
      hyperliquidSubAccounts: hyperliquidSubAccounts ?? [],
      refetchHyperliquidSubAccounts: handleRefetchHyperliquidSubAccounts,
      refetchSession,
      isInitialized,
      connect,
      disconnect,
      isConnecting,
    };
  }, [
    wallet,
    walletInfo,
    handleSetWallet,
    hyperliquidSubAccounts,
    handleRefetchHyperliquidSubAccounts,
    refetchSession,
    isInitialized,
    connect,
    disconnect,
    isConnecting,
  ]);

  return (
    <WalletContext.Provider value={values}>{children}</WalletContext.Provider>
  );
};

export const useActiveWallet = () => {
  return useContext(WalletContext);
};
