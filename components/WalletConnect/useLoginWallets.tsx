import React, {
  useCallback,
  useMemo,
  useState,
  useRef,
  useEffect,
} from 'react';
import { LoginType } from 'superstack-wallet-sdk';
import { useConnect, useAccount, useSignMessage, useDisconnect } from 'wagmi';
import { useLoginModal } from 'superstack-wallet-sdk';
import { PhantomWalletName } from '@solana/wallet-adapter-phantom';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useTranslations } from 'next-intl';
import { InjectedFlagsWindow } from '@/components/common/wallets/EvmWalletSelector';
import IconPhantom from '@/public/icon-phantom.svg';
import IconOKX from '@/public/icon-okx-wallet.svg';
import IconMetaMask from '@/public/icon-metamask.svg';
import IconRabby from '@/public/icon-rabby.svg';
import IconCoinbase from '@/public/icon-coinbase.svg';
import IconWalletConnect from '@/public/walletconnect.svg';
import { toast } from 'sonner';
import bs58 from 'bs58';
import { atom, useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useWalletConnectContext } from './context';
import isMobile from 'is-mobile';
import { SolanaMobileWalletAdapter } from '@solana-mobile/wallet-adapter-mobile';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { getAddress } from 'viem';

const RECENT_LOGIN_WALLET_STORAGE_KEY = 'recent_login_wallet';
const recentLoginWalletAtom = atomWithStorage<LoginTypeAll | null>(
  RECENT_LOGIN_WALLET_STORAGE_KEY,
  null,
);

export const useRecentLoginWallet = () => useAtom(recentLoginWalletAtom);
export const phantomEVMAddressAtom = atom('');

export type LoginTypeAll =
  | LoginType
  | 'MetaMask'
  | 'Rabby'
  | 'Coinbase'
  | 'WalletConnect';

export type GetChallengeWalletType =
  | 'metamask'
  | 'rabby'
  | 'coinbase'
  | 'phantom';

export const useLoginWallets = (isBackup?: boolean) => {
  const t = useTranslations();
  const { client, loginFinishCallback, handleClose } =
    useWalletConnectContext(isBackup);
  const { handleGetChallenge, handleLoginWithChallenge } = useLoginModal({
    client: client!,
    isOpen: true,
    onClose: handleClose,
    onLogin: loginFinishCallback,
    isLoading: false,
  });
  const { setVisible: setWalletModalVisible } = useWalletModal();
  const [isSelectWallet, setIsSelectWallet] = useState(false);

  const {
    wallet: solanaWallet,
    connect: solanaConnect,
    publicKey,
    select,
    wallets,
    signMessage,
    disconnect: disconnectSolana,
  } = useSolanaWallet();

  const [isWalletLogin, setIsWalletLogin] = useState(false);
  const [selectedWalletName, setSelectedWalletName] =
    useState<LoginTypeAll | null>(null);
  const [loginIng, setLoginIng] = useState(false);

  const isLoginWithWallet = useRef(false);

  const [recentLoginWallet, setRecentLoginWallet] = useRecentLoginWallet();

  const { connectors, connectAsync } = useConnect();
  const { address: evmAddress } = useAccount();
  const [, setPhantomEVMAddress] = useAtom(phantomEVMAddressAtom);
  const { signMessageAsync: evmSignMessage } = useSignMessage();
  const { disconnect: disconnectWagmi } = useDisconnect();
  const phantom = useMemo(
    () => wallets.find((wallet) => wallet.adapter.name === PhantomWalletName),
    [wallets],
  );
  const okxWallet = useMemo(
    () => wallets.find((wallet) => wallet.adapter.name === 'OKX Wallet'),
    [wallets],
  );

  const browserWindow: InjectedFlagsWindow | undefined =
    typeof window !== 'undefined' ? (window as InjectedFlagsWindow) : undefined;
  const ethereum = browserWindow?.ethereum;
  const metaMaskConnector = useMemo(
    () => connectors.find((item) => item.name === 'MetaMask'),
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

  const hasCoinbase = Boolean(
    coinbaseConnector?.ready ||
      browserWindow?.coinbaseWalletExtension ||
      ethereum?.isCoinbaseWallet,
  );

  const walletConnectConnector = useMemo(
    () => connectors.find((item) => item.name === 'WalletConnect'),
    [connectors],
  );

  const handleWalletLogin = useCallback(
    async (name: LoginTypeAll) => {
      try {
        if (isLoginWithWallet.current) {
          return;
        }
        isLoginWithWallet.current = true;
        if (name === 'Okx' || name === 'Phantom') {
          if (!publicKey) {
            isLoginWithWallet.current = false;
            return;
          }
          const challengeResponse = await handleGetChallenge(
            publicKey?.toString() ?? '',
          );
          if (challengeResponse && signMessage) {
            const msg = new TextEncoder().encode(challengeResponse.challenge);
            const signature = await signMessage(msg);
            handleLoginWithChallenge(name, {
              wallet_address: publicKey?.toString() ?? '',
              challenge: challengeResponse.challenge,
              signature: bs58.encode(signature),
              isBackup,
            });
            setRecentLoginWallet(name);
          }
        } else {
          if (!evmAddress) {
            isLoginWithWallet.current = false;
            return;
          }
          const challengeResponse = await handleGetChallenge(
            evmAddress,
            name.toLowerCase() as GetChallengeWalletType,
          );
          if (challengeResponse) {
            const signature = await evmSignMessage({
              message: challengeResponse.challenge,
              account: evmAddress as `0x${string}`,
            });
            handleLoginWithChallenge(name as LoginType, {
              wallet_address: evmAddress,
              challenge: challengeResponse.challenge,
              signature: signature,
            });
            setRecentLoginWallet(name);
          }
        }
        setIsWalletLogin(false);
        setSelectedWalletName(null);
        isLoginWithWallet.current = false;
        setLoginIng(false);
      } catch (e) {
        console.error('Failed to login with wallet:', e);
        if (String(e).includes('rejected')) {
          disconnectSolana();
        }
        setIsWalletLogin(false);
        setSelectedWalletName(null);
        isLoginWithWallet.current = false;
        setLoginIng(false);
      }
    },
    [
      disconnectSolana,
      evmAddress,
      evmSignMessage,
      handleGetChallenge,
      handleLoginWithChallenge,
      isBackup,
      publicKey,
      setRecentLoginWallet,
      signMessage,
    ],
  );
  console.log('wallets: ', wallets);
  useEffect(() => {
    if (isSelectWallet && solanaWallet) {
      solanaConnect()
        .catch((e) => toast.error(e))
        .finally(() => setIsSelectWallet(false));
    }
  }, [isSelectWallet, solanaWallet, solanaConnect]);
  const handleWalletConnect = useCallback(
    async (name: LoginTypeAll, isConnectWallet?: boolean) => {
      try {
        if (name === 'WalletConnect') {
          if (!walletConnectConnector) {
            toast.warning(t(`${name} not found`));
            return;
          }
          setLoginIng(true);
          if (evmAddress) {
            await disconnectWagmi();
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          setLoginIng(true);
          setSelectedWalletName(name);
          setIsWalletLogin(!isConnectWallet);
          await connectAsync({
            connector: walletConnectConnector,
          });
          return;
        } else if (name === 'Okx' || name === 'Phantom') {
          if (publicKey) {
            await disconnectSolana();
          }
          if (phantom) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const ethProvider = (window as any).phantom?.ethereum;
            const accounts = await ethProvider.request({
              method: 'eth_requestAccounts',
            });
            const address = getAddress(accounts[0]);
            setPhantomEVMAddress(address);
          }
          if (phantom || okxWallet) {
            setLoginIng(true);
            setSelectedWalletName(name);
            setIsWalletLogin(!isConnectWallet);
            const wallet = name === 'Phantom' ? phantom : okxWallet;
            if (!wallet) {
              toast.warning(t(`${name} not found`));
              setLoginIng(false);

              return;
            }

            if (isMobile()) {
              // 优先移动端 MWA（唤起 app 无 website fallback）
              const targetWallet = wallets.find(
                (wallet) =>
                  wallet.adapter.name === SolanaMobileWalletAdapter.name,
              ); // MWA 的默认 name 是 'Mobile'
              if (!targetWallet) {
                setLoginIng(false);
                select(null);
                setIsSelectWallet(true);
                setWalletModalVisible(true); // 没有就用默认walletmodal
                return;
              }
              select(targetWallet.adapter.name);
              await new Promise((resolve) => setTimeout(resolve, 500));
              await targetWallet.adapter.connect();
            } else {
              select(wallet?.adapter.name ?? null);
              await new Promise((resolve) => setTimeout(resolve, 500));
              await wallet.adapter.connect();
            }
          } else {
            toast.warning(t(`${name} not found`));
          }
        } else {
          let connector = null;
          if (name === 'MetaMask') {
            connector = metaMaskConnector;
          } else if (name === 'Rabby') {
            connector = rabbyConnector;
          } else if (name === 'Coinbase') {
            connector = coinbaseConnector;
          }
          if (!connector) {
            toast.warning(t(`${name} not found`));
            return;
          }
          setLoginIng(true);
          if (evmAddress) {
            await disconnectWagmi();
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          if (connector) {
            await connectAsync({
              connector: connector,
            });
            setSelectedWalletName(name);
            setIsWalletLogin(!isConnectWallet);
          } else {
            toast.warning(t(`${name} not found`));
          }
        }
      } catch (e) {
        console.error('Failed to connect to wallet:', e);
        setLoginIng(false);
        toast.error(t(`Failed to connect to wallet: ${e}`));
      }
    },
    [
      walletConnectConnector,
      evmAddress,
      connectAsync,
      t,
      disconnectWagmi,
      publicKey,
      phantom,
      okxWallet,
      disconnectSolana,
      setPhantomEVMAddress,
      wallets,
      select,
      setWalletModalVisible,
      metaMaskConnector,
      rabbyConnector,
      coinbaseConnector,
    ],
  );

  const walletOptions = useMemo(() => {
    if (isMobile()) {
      return [
        {
          name: 'Phantom',
          label: 'Phantom',
          icon: <IconPhantom className="size-5 rounded-full" />,
          uninstalled: !phantom,
        },
        {
          name: 'WalletConnect',
          label: 'WalletConnect',
          icon: <IconWalletConnect className="size-5 rounded-full" />,
          uninstalled: false,
        },
      ];
    }
    const options = [
      {
        name: 'Phantom',
        label: 'Phantom',
        icon: <IconPhantom className="size-5 rounded-full" />,
        uninstalled: !phantom,
      },
      {
        name: 'Rabby',
        label: 'Rabby',
        icon: <IconRabby className="size-5 rounded-full" />,
        uninstalled: !hasRabby,
      },
      {
        name: 'MetaMask',
        label: 'MetaMask',
        icon: <IconMetaMask className="size-5 rounded-full" />,
        uninstalled: !hasMetaMask,
      },
      {
        name: 'Coinbase',
        label: 'Coinbase Wallet',
        icon: <IconCoinbase className="size-5 rounded-full" />,
        uninstalled: !hasCoinbase,
      },
      {
        name: 'Okx',
        label: 'OKX Wallet',
        icon: <IconOKX className="size-5 rounded-full" />,
        uninstalled: !okxWallet,
      },
    ];
    return options.sort(
      (a, b) => (a.uninstalled ? 1 : 0) - (b.uninstalled ? 1 : 0),
    );
  }, [hasMetaMask, hasRabby, hasCoinbase, phantom, okxWallet]);

  useEffect(() => {
    if (isWalletLogin && (publicKey || evmAddress)) {
      handleWalletLogin(selectedWalletName as LoginType);
    }
  }, [
    isWalletLogin,
    publicKey,
    selectedWalletName,
    evmAddress,
    handleWalletLogin,
  ]);

  const recentLoginWalletOption = useMemo(() => {
    return walletOptions.find((option) => option.name === recentLoginWallet);
  }, [recentLoginWallet, walletOptions]);

  return {
    walletOptions,
    handleWalletLogin,
    handleWalletConnect,
    loginIng,
    isWalletLogin,
    selectedWalletName,
    recentLoginWalletOption,
  };
};
