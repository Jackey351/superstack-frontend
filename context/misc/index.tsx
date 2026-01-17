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
  useState,
} from 'react';
import { useActiveWallet } from '../wallet';
import { useVault } from '@/hooks/use-vault';

export const MiscContext = createContext<{
  instantTradeOpen: boolean;
  setInstantTradeOpen: Dispatch<SetStateAction<boolean>>;
  accountName: string;
  setAccountName: Dispatch<SetStateAction<string>>;
  isWalletReady: boolean;
  mainAccountName: string;
  // tokenTableInnerVirtualListContainerRef: RefObject<HTMLDivElement | null>;
}>({
  instantTradeOpen: false,
  setInstantTradeOpen: () => {},
  accountName: 'Main',
  setAccountName: () => {},
  isWalletReady: false,
  mainAccountName: 'Main',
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
  const { wallet, hyperliquidSubAccounts, currentMainAccount, walletInfo } =
    useActiveWallet();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const [instantTradeOpen, setInstantTradeOpen] = useAtom(instantTradeOpenAtom);
  const [accountName, setAccountName] = useState('Main');
  const [mainAccountName, setMainAccountName] = useState('Main');
  const [isWalletReady, setIsWalletReady] = useAtom(isWalletReadyAtom);
  // const tokenTableInnerVirtualListContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let accountName = '';
    if (wallet?.isHyperliquidMainEthereumAddress) {
      const accountIndex =
        walletInfo?.wallets.find((w) => w.address === wallet?.ethereumAddress)
          ?.account_index ?? -1;
      if (accountIndex === 0) {
        accountName = walletInfo?.account_info.name ?? 'Main';
      } else if (accountIndex > 0) {
        accountName =
          walletInfo?.account_info.sub_accounts.find(
            (w) => w.account_index === accountIndex,
          )?.name ?? '';
      }
    } else if (wallet?.isHyperliquidSubAccountEthereumAddress) {
      accountName =
        hyperliquidSubAccounts.find(
          (subAccount) => subAccount.subAccountUser === wallet?.ethereumAddress,
        )?.name ?? '';
    } else if (wallet?.isHyperliquidVaultEthereumAddress) {
      accountName =
        userLeadingVaults.data.find(
          (vault) => vault.address === wallet?.ethereumAddress,
        )?.name ?? '';
    }
    setAccountName(accountName);
  }, [
    wallet,
    hyperliquidSubAccounts,
    userLeadingVaults,
    walletInfo?.wallets,
    walletInfo?.account_info.name,
    walletInfo?.account_info.sub_accounts,
  ]);

  useEffect(() => {
    let accountName = '';
    const accountIndex =
      walletInfo?.wallets.find((w) => w.address === currentMainAccount)
        ?.account_index ?? -1;
    if (accountIndex === 0) {
      accountName = walletInfo?.account_info.name ?? 'Main';
    } else if (accountIndex > 0) {
      accountName =
        walletInfo?.account_info.sub_accounts.find(
          (w) => w.account_index === accountIndex,
        )?.name ?? '';
    }
    setMainAccountName(accountName);
  }, [
    wallet?.ethereumAddress,
    walletInfo?.account_info.name,
    walletInfo?.account_info.sub_accounts,
    walletInfo?.wallets,
    currentMainAccount,
  ]);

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
        accountName,
        setAccountName,
        isWalletReady,
        mainAccountName,
        // tokenTableInnerVirtualListContainerRef,
      }}
    >
      {children}
    </MiscContext.Provider>
  );
};
