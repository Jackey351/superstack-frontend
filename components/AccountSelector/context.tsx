import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useActiveWallet } from 'superstack-wallet-sdk';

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
  const { wallet } = useActiveWallet();
  console.log('wallet: ', wallet);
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
    try {
      const res = await wallet.createSubAccount(accountName);
      console.log('res: ', res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setOpen(false);
      setCreateAccountOpen(false);
    }
  }, [accountName, setOpen, wallet]);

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
