import { reflinkCodeAtom } from '@/context/referral';
import { useConnect, WalletClient, WalletInfo } from 'superstack-wallet-sdk';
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
  clientBackup: WalletClient | null;
  isLoading?: boolean;
  isLoadingBackup?: boolean;
  handleClose: () => void;
  loginFinishCallback?: (walletInfo: WalletInfo) => void;
  loginFinishCallbackBackup?: (walletInfo: WalletInfo) => void;
}>({
  isOpen: false,
  setIsOpen: () => {},
  isEventListenerAdded: false,
  client: null,
  clientBackup: null,
  handleClose: () => {},
});

export const WalletConnectProvider: FC<{
  children: React.ReactNode;
  isBackup?: boolean;
}> = ({ children, isBackup }) => {
  const [isOpen, setIsOpen] = useState(
    !isBackup && !localStorage.getItem('userId'),
  );
  const [innerWalletState, setInnerWalletState] = useState<{
    client: WalletClient | null;
    isLoading: boolean;
    onClose: () => void;
    onLogin: (walletInfo: WalletInfo) => void;
  }>({ client: null, isLoading: false, onClose: () => {}, onLogin: () => {} });
  const [innerWalletStateBackup, setInnerWalletStateBackup] = useState<{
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
  const handleClose = useCallback(
    (isBackup?: boolean) => {
      // setIsOpen(false);
      let address;
      if (isBackup) {
        // innerWalletStateBackup.onClose?.();
        address = innerWalletStateBackup.client?.solanaAddress;
      } else {
        // innerWalletState.onClose?.();
        address = innerWalletState.client?.solanaAddress;
      }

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
    },
    [innerWalletStateBackup, innerWalletState, reflinkCode, bindReflinkData],
  );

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
      isBackup?: boolean,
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

      if (isBackup) {
        setInnerWalletStateBackup(state);
      } else {
        setInnerWalletState(state);
      }

      if (pathname === '/portfolio') {
        setTimeout(() => {
          setIsOpen(true);
        }, 0);
      }
    };
    const handleHideModal = (isBackup?: boolean) => {
      handleClose(isBackup);
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleShowLoginModalMethod = (e: any) =>
      handleShowLoginModal(e, isBackup);
    const handleHideLoginModalMethod = () => handleHideModal(isBackup);

    window.addEventListener(
      'showLoginModal' + (isBackup ? 'Backup' : ''),
      handleShowLoginModalMethod,
    );
    window.addEventListener(
      'hideModal' + (isBackup ? 'Backup' : ''),
      handleHideLoginModalMethod,
    );
    setIsEventListenerAdded(true);

    return () => {
      window.removeEventListener(
        'showLoginModal' + (isBackup ? 'Backup' : ''),
        handleShowLoginModalMethod,
      );
      window.removeEventListener(
        'hideModal' + (isBackup ? 'Backup' : ''),
        handleHideLoginModalMethod,
      );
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
        clientBackup: innerWalletStateBackup.client,
        isLoading: innerWalletState.isLoading,
        isLoadingBackup: innerWalletStateBackup.isLoading,
        loginFinishCallback: innerWalletState.onLogin,
        loginFinishCallbackBackup: innerWalletStateBackup.onLogin,
        handleClose,
      }}
    >
      {children}
    </WalletConnectContext.Provider>
  );
};

export const useWalletConnectContext = (isBackup?: boolean) => {
  const {
    client,
    clientBackup,
    isLoading,
    isLoadingBackup,
    loginFinishCallback,
    loginFinishCallbackBackup,
    ...rest
  } = useContext(WalletConnectContext);
  return {
    client: isBackup ? clientBackup : client,
    isLoading: isBackup ? isLoadingBackup : isLoading,
    loginFinishCallback: isBackup
      ? loginFinishCallbackBackup
      : loginFinishCallback,
    ...rest,
  };
};
