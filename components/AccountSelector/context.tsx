import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { toast } from 'sonner';
import { useActiveWallet } from '@/context/wallet';
import { useTranslations } from 'next-intl';
import { AccountMode, Network } from 'superstack-wallet-sdk';
import { useCrossMargin } from '@/context/crossMargin';

export enum CreateAccountStep {
  SELECT_MODE = 'select_mode',
  SET_ACCOUNT_NAME = 'set_account_name',
}

export const AccountSelectorContext = createContext<{
  accountSelectorOpen: boolean;
  setAccountSelectorOpen: (open: boolean) => void;
  createAccountOpen: boolean;
  setCreateAccountOpen: (open: boolean) => void;
  mode: AccountMode | null;
  setMode: (mode: AccountMode) => void;
  accountName: string;
  setAccountName: (accountName: string) => void;
  isLoading: boolean;
  currentStep: CreateAccountStep;
  setCurrentStep: (step: CreateAccountStep) => void;
  onSubmit: () => void;
}>({
  accountSelectorOpen: false,
  setAccountSelectorOpen: () => {},
  createAccountOpen: false,
  setCreateAccountOpen: () => {},
  mode: null,
  setMode: () => {},
  accountName: '',
  setAccountName: () => {},
  isLoading: false,
  currentStep: CreateAccountStep.SELECT_MODE,
  setCurrentStep: () => {},
  onSubmit: () => {},
});

export const AccountSelectorProvider: FC<{
  children: ReactNode;
  open: boolean;
  setOpen: (open: boolean) => void;
}> = ({ children, open, setOpen }) => {
  const t = useTranslations();
  const { wallet, setWallet } = useActiveWallet();
  const [createAccountOpen, setCreateAccountOpen] = useState(false);
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [accountName, setAccountName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { isCrossMarginEnabled, setAccountMode } = useCrossMargin();

  const [currentStep, setCurrentStep] = useState<CreateAccountStep>(
    // isCrossMarginEnabled
    //   ? CreateAccountStep.SELECT_MODE
    //   : CreateAccountStep.SET_ACCOUNT_NAME,
    CreateAccountStep.SET_ACCOUNT_NAME,
  );

  const onSubmit = useCallback(async () => {
    if (!wallet?.ethereumAddress) {
      return;
    }
    setIsLoading(true);
    const loadingToast = toast.loading(t('creating_account'));
    try {
      const res = await wallet.walletAPI?.createSubAccount(accountName);
      setTimeout(() => {
        const accountIndex =
          res?.account_info.sub_accounts.find(
            (subAccount) => subAccount.name === accountName,
          )?.account_index ?? -1;
        const account = res?.wallets.find(
          (wallet) =>
            wallet.account_index === accountIndex &&
            wallet.network === Network.Ethereum &&
            wallet.wallet_set.startsWith('Secondary-'),
        )?.address;

        if (account) {
          setWallet({
            ethereumAddress: account,
            parentEthereumAddress: account,
          });
        }
        if (mode === AccountMode.Unified) {
          setAccountMode(AccountMode.Unified);
        } else {
          setAccountMode(AccountMode.Advanced);
        }
        toast.success(t('account_created', { accountName }), {
          id: loadingToast,
        });
      }, 200);
    } catch (error) {
      console.error(error);
      toast.error((error as Error)?.message || String(error), {
        id: loadingToast,
      });
    } finally {
      setIsLoading(false);
      setOpen(false);
      setCreateAccountOpen(false);
    }
  }, [
    accountName,
    mode,
    setAccountMode,
    setOpen,
    setWallet,
    t,
    wallet?.ethereumAddress,
    wallet?.walletAPI,
  ]);

  useEffect(() => {
    if (!open) {
      // setIsLoading(false);
      // if (isCrossMarginEnabled) {
      //   setCurrentStep(CreateAccountStep.SELECT_MODE);
      // } else {
      //   setCurrentStep(CreateAccountStep.SET_ACCOUNT_NAME);
      // }
      setCurrentStep(CreateAccountStep.SET_ACCOUNT_NAME);
      setMode(null);
      setAccountName('');
    }
  }, [open, isCrossMarginEnabled]);

  return (
    <AccountSelectorContext.Provider
      value={{
        accountSelectorOpen: open,
        setAccountSelectorOpen: setOpen,
        createAccountOpen,
        setCreateAccountOpen,
        mode,
        setMode,
        accountName,
        setAccountName,
        isLoading,
        currentStep,
        setCurrentStep,
        onSubmit,
      }}
    >
      {children}
    </AccountSelectorContext.Provider>
  );
};

export const useAccountSelector = () => {
  return useContext(AccountSelectorContext);
};
