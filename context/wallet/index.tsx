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
  AccountMode,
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
      try {
        localStorage.setItem(
          'embedded_wallet_access_token',
          session.access_token,
        );
      } catch {}
    }
  }, [session, setAccessToken]);

  useEffect(() => {
    const handler = () => {
      try {
        localStorage.removeItem('embedded_wallet_access_token');
      } catch {}
      setAccessToken(undefined);
    };
    window.addEventListener('session-expired', handler);
    return () => {
      window.removeEventListener('session-expired', handler);
    };
  }, [setAccessToken]);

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

    const isVaildParentEthereumAddress = walletInfo.wallets.find(
      (w) =>
        w.address === initialHLWalletType?.parentEthereumAddress &&
        w.network === Network.Ethereum,
    );

    setCurrentParentEthereumAddress(
      isVaildParentEthereumAddress
        ? initialHLWalletType?.parentEthereumAddress
        : walletInfo.wallets.find(
            (w) => w.account_index === 0 && w.network === Network.Ethereum,
          )?.address,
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
      setCurrentEthereumAddress(superstackEthereumRootAccount?.address);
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
    let mainAccountName = '';
    let accountMode = AccountMode.Advanced;
    let mainAccountMode = AccountMode.Advanced;
    let accountIndex = -1;
    let mainAccountIndex = -1;

    const currentParentAcount = walletInfo?.wallets.find(
      (w) =>
        w.address === currentParentEthereumAddress &&
        w.network === Network.Ethereum,
    );
    if (currentParentAcount) {
      mainAccountIndex = currentParentAcount.account_index;
      mainAccountName =
        mainAccountIndex === 0
          ? (walletInfo?.account_info?.name ?? 'Main')
          : (walletInfo?.account_info?.sub_accounts.find(
              (w) => w.account_index === mainAccountIndex,
            )?.name ?? '');
      mainAccountMode =
        mainAccountIndex === 0
          ? (walletInfo?.account_info?.credit_account?.account_mode ??
            AccountMode.Advanced)
          : (walletInfo?.account_info?.sub_accounts.find(
              (w) => w.account_index === mainAccountIndex,
            )?.credit_account?.account_mode ?? AccountMode.Advanced);
    }

    const currentAcountMaybeVault = userLeadingVaults.find(
      (vault) => vault.address === currentEthereumAddress,
    );
    const currentAcountMaybeSubAccount = hyperliquidSubAccounts?.find(
      (subAccount) => subAccount.subAccountUser === currentEthereumAddress,
    );
    const currentAcountMaybeSuperstackEthereumAccount =
      walletInfo?.wallets.find(
        (w) =>
          w.address === currentEthereumAddress &&
          w.network === Network.Ethereum,
      );
    if (currentAcountMaybeVault) {
      accountIndex = -1;
      accountName = currentAcountMaybeVault.name;
      accountMode =
        mainAccountMode !== AccountMode.Unified
          ? mainAccountMode
          : AccountMode.Advanced;
    } else if (currentAcountMaybeSubAccount) {
      accountIndex = -1;
      accountName = currentAcountMaybeSubAccount.name;
      accountMode =
        mainAccountMode !== AccountMode.Unified
          ? mainAccountMode
          : AccountMode.Advanced;
    } else if (currentAcountMaybeSuperstackEthereumAccount) {
      accountIndex = currentAcountMaybeSuperstackEthereumAccount.account_index;
      accountName =
        accountIndex === 0
          ? (walletInfo?.account_info?.name ?? 'Main')
          : (walletInfo?.account_info?.sub_accounts.find(
              (w) => w.account_index === accountIndex,
            )?.name ?? '');
      accountMode =
        accountIndex === 0
          ? (walletInfo?.account_info?.credit_account?.account_mode ??
            AccountMode.Advanced)
          : (walletInfo?.account_info?.sub_accounts.find(
              (w) => w.account_index === accountIndex,
            )?.credit_account?.account_mode ?? AccountMode.Advanced);
    }

    const isHyperliquidVaultEthereumAddress = !!userLeadingVaults.some(
      (vault) => vault.address === currentEthereumAddress,
    );
    const isHyperliquidSubAccountEthereumAddress =
      !!hyperliquidSubAccounts?.some(
        (subAccount) => subAccount.subAccountUser === currentEthereumAddress,
      );

    const rootAccountMode =
      walletInfo?.account_info?.credit_account?.account_mode ??
      AccountMode.Advanced;

    return {
      userId: walletInfo.id,
      accountMode,
      mainAccountMode,
      rootAccountMode,
      isUnifiedMode: accountMode === AccountMode.Unified,
      isMainUnifiedMode: mainAccountMode === AccountMode.Unified,
      isRootUnifiedMode: rootAccountMode === AccountMode.Unified,
      isBasicMode: accountMode === AccountMode.Basic,
      isMainBasicMode: mainAccountMode === AccountMode.Basic,
      isRootBasicMode: rootAccountMode === AccountMode.Basic,
      isAdvancedMode: accountMode === AccountMode.Advanced,
      isMainAdvancedMode: mainAccountMode === AccountMode.Advanced,
      isRootAdvancedMode: rootAccountMode === AccountMode.Advanced,
      accountName,
      mainAccountName,
      rootAccountName: walletInfo?.account_info?.name ?? 'Main',
      accountIndex: accountIndex,
      mainAccountIndex,
      rootAccountIndex: 0,
      rootEthereumAddress: (superstackEthereumRootAccount?.address ??
        '') as `0x${string}`,
      rootSolanaAddress: superstackSolanaRootAccount?.address ?? '',
      solanaAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === mainAccountIndex &&
            w.network === Network.Solana,
        )?.address ?? '',
      forwardSolanaAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === mainAccountIndex &&
            w.network === Network.Solana &&
            (w.wallet_set === 'Forward-0' ||
              w.wallet_set === `SecondaryForward-${mainAccountIndex - 1}-0`),
        )?.address ?? null,
      forwardEthereumAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === mainAccountIndex &&
            w.network === Network.Ethereum &&
            (w.wallet_set === 'Forward-0' ||
              w.wallet_set === `SecondaryForward-${mainAccountIndex - 1}-0`),
        )?.address ?? null,
      forward1SolanaAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === mainAccountIndex &&
            w.network === Network.Solana &&
            (w.wallet_set === 'Forward-1' ||
              w.wallet_set === `SecondaryForward-${mainAccountIndex - 1}-1`),
        )?.address ?? null,
      forward1EthereumAddress:
        walletInfo?.wallets.find(
          (w) =>
            w.account_index === mainAccountIndex &&
            w.network === Network.Ethereum &&
            (w.wallet_set === 'Forward-1' ||
              w.wallet_set === `SecondaryForward-${mainAccountIndex - 1}-1`),
        )?.address ?? null,
      // ethereumAddress: '0xdb2ca1bc72336b66d4c5889cc90d48723364efc5',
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
    };
  }, [
    currentEthereumAddress,
    currentParentEthereumAddress,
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
