import { reflinkCodeAtom } from '@/context/referral';
// import { useActiveWallet } from '@/context/wallet';
// import { useEventCallback } from '@/hooks/use-event-callback';
import { useRefLink } from '@/hooks/use-ref-link';
import { useAtom } from 'jotai';
import { getBaseUrl } from '@/constants';
import {
  createContext,
  FC,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Network, WalletClient, WalletInfo } from 'superstack-wallet-sdk';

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
  const [isOpen, setIsOpen] = useState(false);
  // const [unLoggedIn, setUnLoggedIn] = useState(false);
  // const { connect } = useActiveWallet();
  // const connectFunc = useEventCallback(() => connect());
  const [innerWalletState, setInnerWalletState] = useState<{
    client: WalletClient | null;
    isLoading: boolean;
    onClose: () => void;
    onLogin: (walletInfo: WalletInfo) => void;
  }>({ client: null, isLoading: false, onClose: () => {}, onLogin: () => {} });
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

  // useEffect(() => {
  //   fetch('https://wallet-service.superstack.xyz/session', {
  //     credentials: 'include',
  //   }).then((res) => {
  //     setUnLoggedIn(!res.ok);
  //   });
  // }, []);

  // useEffect(() => {
  //   if (unLoggedIn) {
  //     connectFunc();
  //   }
  // }, [connectFunc, unLoggedIn]);
  useEffect(() => {
    const handleShowLoginModal = (
      e: CustomEvent<{
        client: WalletClient;
        isLoading?: boolean;
        onClose?: () => void;
        onLogin?: (walletInfo: WalletInfo) => void;
        hideLoginModal?: boolean;
      }>,
    ) => {
      const walletServiceBaseUrl =
        getBaseUrl().walletServiceBaseUrl ??
        'https://wallet-service.superstack.xyz';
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
      if (!e.detail.hideLoginModal) {
        const urlParams = new URLSearchParams(window.location.search);
        const walletOauthProvider = urlParams.get('wallet_oauth_provider');
        if (!walletOauthProvider && !localStorage.getItem('userId')) {
          setIsOpen(true);
        }
      }
    };
    const handleHideModal = () => {
      handleClose();
    };
    const handleHideLoginModalMethod = () => handleHideModal();

    window.addEventListener(
      'showLoginModal',
      handleShowLoginModal as EventListener,
    );
    window.addEventListener('hideModal', handleHideLoginModalMethod);
    setIsEventListenerAdded(true);

    return () => {
      window.removeEventListener(
        'showLoginModal',
        handleShowLoginModal as EventListener,
      );
      window.removeEventListener('hideModal', handleHideLoginModalMethod);
      setIsEventListenerAdded(false);
    };
  }, [handleClose]);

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
