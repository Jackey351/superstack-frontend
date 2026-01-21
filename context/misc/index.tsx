import { setWalletAddress } from '@/lib/request';
import { atom, useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import {
  createContext,
  Dispatch,
  FC,
  // RefObject,
  SetStateAction,
  useEffect,
  // useRef,
} from 'react';
import { useActiveWallet } from '../wallet';

export const MiscContext = createContext<{
  instantTradeOpen: boolean;
  setInstantTradeOpen: Dispatch<SetStateAction<boolean>>;
  isWalletReady: boolean;
  // tokenTableInnerVirtualListContainerRef: RefObject<HTMLDivElement | null>;
}>({
  instantTradeOpen: false,
  setInstantTradeOpen: () => {},
  isWalletReady: false,
  // tokenTableInnerVirtualListContainerRef: { current: null },
});

const instantTradeOpenAtom = atomWithStorage('instantTradeOpen', false);
export const isWalletReadyAtom = atom(false);
// export const isNoRenderingAtom = atom(true);
export const scrollTopRecordAtom = atom<{
  perps: number;
  spot: number;
}>({
  perps: 0,
  spot: 0,
});

export const MiscProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useActiveWallet();
  const [instantTradeOpen, setInstantTradeOpen] = useAtom(instantTradeOpenAtom);
  const [isWalletReady, setIsWalletReady] = useAtom(isWalletReadyAtom);
  // const tokenTableInnerVirtualListContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wallet?.solanaAddress) {
      setWalletAddress(wallet.solanaAddress);
      setIsWalletReady(true);
    }
  }, [setIsWalletReady, wallet?.solanaAddress]);
  useEffect(() => {
    window.addEventListener('session-expired', () => {
      setWalletAddress('');
    });
  }, []);
  return (
    <MiscContext.Provider
      value={{
        instantTradeOpen,
        setInstantTradeOpen,
        isWalletReady,
        // tokenTableInnerVirtualListContainerRef,
      }}
    >
      {children}
    </MiscContext.Provider>
  );
};
