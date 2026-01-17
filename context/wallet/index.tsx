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
} from 'superstack-wallet-sdk';
import { hyperliquidService } from '@/services/hyperliquid';
import { QueryObserverResult, useQuery } from '@tanstack/react-query';
import { requestSession, SessionResponse } from '@/api/telegram';
import { accessTokenAtom } from '../referral';
import { atom, useSetAtom } from 'jotai';
import { useQueryUserLeadingVaults } from '../vault/hyperliquid/hooks/useQueryUserLeadingVaults';
import {
  RefetchHyperliquidSubAccountsResponse,
  WalletContextType,
  ActiveWalletInfo,
} from './types';

export const activeWalletAtom = atom<WalletContextType['wallet']>();

export const WalletContext = createContext<WalletContextType>({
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
  const [currentEthereumAddress, setCurrentEthereumAddress] = useState<
    string | undefined
  >();
  const [currentParentEthereumAddress, setCurrentParentEthereumAddress] =
    useState<string | undefined>();
  const setAccessToken = useSetAtom(accessTokenAtom);
  const setActiveWallet = useSetAtom(activeWalletAtom);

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
  const superstackSolanaRootAccount = useMemo(
    () =>
      walletInfo?.wallets.find(
        (w) =>
          w.account_index === 0 &&
          w.network === Network.Solana &&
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

  const { data: session, refetch: refetchSession } = useQuery({
    queryKey: ['session'],
    queryFn: () => requestSession(),
    enabled: !!currentParentEthereumAddress,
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
      { user: currentParentEthereumAddress ?? '' },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.subAccounts(params),
    enabled: !!currentParentEthereumAddress,
  });

  const { data: userLeadingVaults = [], status: userLeadingVaultsStatus } =
    useQueryUserLeadingVaults(currentParentEthereumAddress);

  const currentVaultAccountInfo = useMemo<
    | {
        name: string;
        address: string;
      }
    | undefined
  >(() => {
    return userLeadingVaults.find(
      (vault) => vault.address === currentEthereumAddress,
    );
  }, [userLeadingVaults, currentEthereumAddress]);
  const currentHyperliquidSubAccountInfo = useMemo<
    | {
        name: string;
        master: `0x${string}`;
        subAccountUser: `0x${string}`;
      }
    | undefined
  >(() => {
    return hyperliquidSubAccounts?.find(
      (subAccount) => subAccount.subAccountUser === currentEthereumAddress,
    );
  }, [hyperliquidSubAccounts, currentEthereumAddress]);
  const currentSuperstackEthereumAccountInfo = useMemo<
    | {
        address: string;
        isRoot: boolean;
        accountIndex: number;
        name: string;
      }
    | undefined
  >(() => {
    const wallet = walletInfo?.wallets.find(
      (w) => w.address === currentEthereumAddress,
    );
    if (!wallet) {
      return undefined;
    }
    return {
      address: wallet.address,
      isRoot: wallet.account_index === 0,
      accountIndex: wallet.account_index,
      name:
        wallet.account_index === 0
          ? (walletInfo?.account_info?.name ?? 'Main')
          : (walletInfo?.account_info?.sub_accounts.find(
              (w) => w.account_index === wallet.account_index,
            )?.name ?? ''),
    };
  }, [
    currentEthereumAddress,
    walletInfo?.account_info?.name,
    walletInfo?.account_info?.sub_accounts,
    walletInfo?.wallets,
  ]);

  const handleRefetchHyperliquidSubAccounts = useCallback(() => {
    return new Promise<RefetchHyperliquidSubAccountsResponse>((resolve) => {
      setTimeout(async () => {
        const res = await refetchHyperliquidSubAccounts();
        resolve(res);
      }, 1500);
    });
  }, [refetchHyperliquidSubAccounts]);

  const handleSetWallet = useCallback(
    (newWallet: { ethereumAddress: string; parentEthereumAddress: string }) => {
      setCurrentEthereumAddress(newWallet.ethereumAddress);
      setCurrentParentEthereumAddress(newWallet.parentEthereumAddress);
    },
    [],
  );
  useEffect(() => {
    if (!currentEthereumAddress || !window) return;
    window.localStorage.setItem(
      'initialHLWalletType',
      JSON.stringify({
        ethereumAddress: currentEthereumAddress,
        parentEthereumAddress: currentParentEthereumAddress,
      }),
    );
  }, [currentEthereumAddress, currentParentEthereumAddress]);
  useEffect(() => {
    if (!isSDKInitialized) return;
    setIsInitialized(true);
    if (!walletInfo?.id) {
      setCurrentEthereumAddress(undefined);
      setCurrentParentEthereumAddress(undefined);
      return;
    }
    localStorage.setItem('userId', walletInfo.id);

    let initialHLWalletType:
      | { ethereumAddress: string; parentEthereumAddress: string }
      | undefined;
    try {
      initialHLWalletType = JSON.parse(
        window.localStorage.getItem('initialHLWalletType') ?? '{}',
      );
    } catch {}

    setCurrentParentEthereumAddress(
      initialHLWalletType?.parentEthereumAddress ??
        walletInfo.wallets.find(
          (w) => w.account_index === 0 && w.network === Network.Ethereum,
        )?.address ??
        '',
    );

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
    const isSuperstackAddressValid =
      superstackEthereumRootAccount?.address ===
        initialHLWalletType?.ethereumAddress ||
      superstackEthereumSubAccountList.some(
        (w) => w.address === initialHLWalletType?.ethereumAddress,
      );
    if (
      isVaultAddressValid ||
      isSubAccountAddressValid ||
      isSuperstackAddressValid
    ) {
      setCurrentEthereumAddress(initialHLWalletType?.ethereumAddress);
    } else {
      setCurrentEthereumAddress(undefined);
    }
  }, [
    hyperliquidSubAccounts,
    hyperliquidSubAccountsStatus,
    isSDKInitialized,
    superstackEthereumRootAccount?.address,
    superstackEthereumSubAccountList,
    userLeadingVaults,
    userLeadingVaultsStatus,
    walletInfo?.id,
    walletInfo?.wallets,
  ]);
  const wallet = useMemo<ActiveWalletInfo | undefined>(() => {
    if (!isSDKInitialized || !walletInfo) return;
    if (!currentEthereumAddress) {
      return;
    }

    let accountName = '';
    if (currentVaultAccountInfo) {
      accountName = currentVaultAccountInfo.name;
    } else if (currentHyperliquidSubAccountInfo) {
      accountName = currentHyperliquidSubAccountInfo.name;
    } else if (currentSuperstackEthereumAccountInfo) {
      accountName = currentSuperstackEthereumAccountInfo.name;
    }

    let accountIndex = -1;
    const superstackEthereumAccount = walletInfo?.wallets.find(
      (w) =>
        w.address === currentParentEthereumAddress &&
        w.network === Network.Ethereum,
    );
    if (superstackEthereumAccount) {
      accountIndex = superstackEthereumAccount.account_index;
    }

    const isHyperliquidVaultEthereumAddress = !!userLeadingVaults.some(
      (vault) => vault.address === currentEthereumAddress,
    );
    const isHyperliquidSubAccountEthereumAddress =
      !!hyperliquidSubAccounts?.some(
        (subAccount) => subAccount.subAccountUser === currentEthereumAddress,
      );

    return {
      userId: walletInfo.id,
      accountName,
      rootEthereumAddress: (superstackEthereumRootAccount?.address ??
        '') as `0x${string}`,
      rootSolanaAddress: superstackSolanaRootAccount?.address ?? '',
      solanaAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === accountIndex && w.network === Network.Solana,
        )?.address ?? '',
      forwardSolanaAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === accountIndex &&
            w.network === Network.Solana &&
            (w.wallet_set.startsWith('Forward-') ||
              w.wallet_set.startsWith('SecondaryForward-')),
        )?.address ?? null,
      forwardEthereumAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === accountIndex &&
            w.network === Network.Ethereum &&
            (w.wallet_set.startsWith('Forward-') ||
              w.wallet_set.startsWith('SecondaryForward-')),
        )?.address ?? null,
      ethereumAddress: currentEthereumAddress as `0x${string}`,
      ethereumMainAddress: currentParentEthereumAddress as `0x${string}`,
      isSuperstackRootEthereumAddress:
        superstackEthereumRootAccount?.address === currentEthereumAddress,
      isSuperstackSubAccountEthereumAddress:
        superstackEthereumSubAccountList.some(
          (w) => w.address === currentEthereumAddress,
        ),
      isHyperliquidVaultEthereumAddress,
      isHyperliquidSubAccountEthereumAddress,
      isHyperliquidMainEthereumAddress:
        !isHyperliquidVaultEthereumAddress &&
        !isHyperliquidSubAccountEthereumAddress,
      walletInfo: walletInfo,
      walletAPI: walletAPI,
      accountIndex: accountIndex,
    };
  }, [
    currentEthereumAddress,
    currentHyperliquidSubAccountInfo,
    currentParentEthereumAddress,
    currentSuperstackEthereumAccountInfo,
    currentVaultAccountInfo,
    hyperliquidSubAccounts,
    isSDKInitialized,
    superstackEthereumRootAccount?.address,
    superstackEthereumSubAccountList,
    superstackSolanaRootAccount?.address,
    userLeadingVaults,
    walletAPI,
    walletInfo,
  ]);
  useEffect(() => {
    if (wallet) {
      setActiveWallet(wallet);
    }
  }, [wallet, setActiveWallet]);

  console.log('wallet: ', wallet);
  console.log('walletInfo: ', walletInfo);
  console.log('currentEthereumAddress: ', currentEthereumAddress);
  console.log('currentParentEthereumAddress: ', currentParentEthereumAddress);
  console.log(
    'currentSuperstackEthereumAccountInfo: ',
    currentSuperstackEthereumAccountInfo,
  );
  console.log('currentVaultAccountInfo: ', currentVaultAccountInfo);
  console.log(
    'currentHyperliquidSubAccountInfo: ',
    currentHyperliquidSubAccountInfo,
  );
  console.log('hyperliquidSubAccounts: ', hyperliquidSubAccounts);
  console.log('userLeadingVaults: ', userLeadingVaults);
  console.log('userLeadingVaultsStatus: ', userLeadingVaultsStatus);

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
