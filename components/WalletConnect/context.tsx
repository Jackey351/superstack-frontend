import { reflinkCodeAtom } from '@/context/referral';
import {
  Network,
  useConnect,
  WalletClient,
  WalletInfo,
} from 'superstack-wallet-sdk';
import { useAtom } from 'jotai';
import { usePathname } from 'next/navigation';
import {
  createContext,
  FC,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useRefLink } from '@/hooks/use-ref-link';

export const WalletConnectContext = createContext<{
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isEventListenerAdded: boolean;
  client: WalletClient | null;
  isLoading?: boolean;
  handleClose: () => void;
  loginFinishCallback?: (walletInfo: WalletInfo) => void;
}>({
  isOpen: false,
  setIsOpen: () => {},
  isEventListenerAdded: false,
  client: null,
  handleClose: () => {},
});

export const WalletConnectProvider: FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(!localStorage.getItem('userId'));
  const [innerWalletState, setInnerWalletState] = useState<{
    client: WalletClient | null;
    isLoading: boolean;
    onClose: () => void;
    onLogin: (walletInfo: WalletInfo) => void;
  }>({ client: null, isLoading: false, onClose: () => {}, onLogin: () => {} });
  const { isConnecting } = useConnect();
  const pathname = usePathname();
  const [isEventListenerAdded, setIsEventListenerAdded] = useState(false);
  // const { bindReflink } = useReferral();
  const [reflinkCode] = useAtom(reflinkCodeAtom);
  const { bindReflinkData } = useRefLink();
  const handleClose = useCallback(() => {
    // setIsOpen(false);
    const address = innerWalletState.client?.walletInfo?.wallets.find(
      (wallet) =>
        wallet.network === Network.Solana &&
        wallet.account_index === 0 &&
        wallet.wallet_set === 'Main',
    )?.address;

    if (!address) {
      return;
    }
    if (reflinkCode) {
      console.log('bindReflink');
      bindReflinkData(address, reflinkCode);
    }
    // else if (enterWithoutCodeSuccess === undefined) {
    //   console.log('handleEnterWithoutCode');
    //   handleEnterWithoutCode(address);
    // }
  }, [innerWalletState, reflinkCode, bindReflinkData]);

  useEffect(() => {
    if (isConnecting) {
      return;
    }
    const handleShowLoginModal = (
      e: CustomEvent<{
        client: WalletClient;
        isLoading?: boolean;
        onClose?: () => void;
        onLogin?: (walletInfo: WalletInfo) => void;
      }>,
    ) => {
      console.log('showLoginModal', e.detail);
      const walletServiceBaseUrl =
        process.env.NEXT_PUBLIC_WALLET_BASE_URL ??
        'https://wallet-service.test.superstack.xyz';
      if (walletServiceBaseUrl) {
        try {
          // Override the SDK client baseURL in case it was initialized with the legacy host
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const sdkClient = e.detail.client as any;
          if (sdkClient?.api?.defaults?.baseURL !== walletServiceBaseUrl) {
            if (sdkClient?.api?.defaults) {
              sdkClient.api.defaults.baseURL = walletServiceBaseUrl;
            }
          }
        } catch (error) {
          console.warn('Failed to override wallet service baseURL', error);
        }
      }

      const state = {
        client: e.detail.client,
        isLoading: e.detail.isLoading || false,
        onClose: e.detail.onClose || (() => {}),
        onLogin: e.detail.onLogin || (() => {}),
      };

      setInnerWalletState(state);

      if (pathname === '/portfolio') {
        setTimeout(() => {
          setIsOpen(true);
        }, 0);
      }
    };
    const handleHideModal = () => {
      handleClose();
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleShowLoginModalMethod = (e: any) => handleShowLoginModal(e);
    const handleHideLoginModalMethod = () => handleHideModal();

    window.addEventListener('showLoginModal', handleShowLoginModalMethod);
    window.addEventListener('hideModal', handleHideLoginModalMethod);
    setIsEventListenerAdded(true);

    return () => {
      window.removeEventListener('showLoginModal', handleShowLoginModalMethod);
      window.removeEventListener('hideModal', handleHideLoginModalMethod);
      setIsEventListenerAdded(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleClose, isConnecting]);

  return (
    <WalletConnectContext.Provider
      value={{
        isOpen,
        setIsOpen,
        isEventListenerAdded,
        client: innerWalletState.client,
        isLoading: innerWalletState.isLoading,
        loginFinishCallback: innerWalletState.onLogin,
        handleClose,
      }}
    >
      {children}
    </WalletConnectContext.Provider>
  );
};

export const useWalletConnectContext = () => {
  const { client, isLoading, loginFinishCallback, ...rest } =
    useContext(WalletConnectContext);
  return {
    client: client,
    isLoading: isLoading,
    loginFinishCallback: loginFinishCallback,
    ...rest,
  };
};
