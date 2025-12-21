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

export enum AccountMode {
  BASIC = 'basic',
  UNIFIED = 'unified',
}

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
  const { wallet } = useActiveWallet();
  const [createAccountOpen, setCreateAccountOpen] = useState(false);
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [accountName, setAccountName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<CreateAccountStep>(
    CreateAccountStep.SELECT_MODE,
  );

  const onSubmit = useCallback(async () => {
    if (!wallet?.solanaAddress) {
      return;
    }
    setIsLoading(true);
    const loadingToast = toast.loading(t('creating_account'));
    try {
      await wallet.walletAPI?.createSubAccount(accountName);
      toast.success(t('account_created', { accountName }), {
        id: loadingToast,
      });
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
  }, [accountName, setOpen, t, wallet]);

  useEffect(() => {
    if (!open) {
      setIsLoading(false);
      setCurrentStep(CreateAccountStep.SELECT_MODE);
      setMode(null);
      setAccountName('');
    }
  }, [open]);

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
