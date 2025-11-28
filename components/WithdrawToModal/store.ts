import { atom, useAtom } from 'jotai';
import { AccountToken } from '../ActiveWallet/context/useAccountTokenList';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';

export const withdrawStepAtom = atom<number>(0);

export enum WithdrawStep {
  WITHDRAW_TO = 'withdraw_to',
  SELECT_TOKEN = 'select_token',
  SELECT_METHOD = 'select_method',
  LOADING = 'loading',
  START = 'start',
  BASE_INFO = 'base_info',
  ONBOARDING = 'onboarding',
  VERIFY_IDENTITY = 'verify_identity',
  ADD_BANK_ACCOUNT = 'add_bank_account',
  SET_AMOUNT = 'set_amount',
}

export const WithdrawSteps = [
  WithdrawStep.WITHDRAW_TO,
  WithdrawStep.SELECT_TOKEN,
  WithdrawStep.SET_AMOUNT,
];

export const WithdrawToBankAccountSteps = [
  WithdrawStep.WITHDRAW_TO,
  WithdrawStep.LOADING,
  WithdrawStep.START,
  WithdrawStep.BASE_INFO,
  WithdrawStep.ONBOARDING,
  WithdrawStep.VERIFY_IDENTITY,
  WithdrawStep.ADD_BANK_ACCOUNT,
  WithdrawStep.SET_AMOUNT,
  WithdrawStep.SELECT_TOKEN,
];

export const WithdrawToCoinbaseSteps = [
  WithdrawStep.WITHDRAW_TO,
  WithdrawStep.SET_AMOUNT,
];

export const useWithdrawStep = () => {
  const [step, setStep] = useAtom(withdrawStepAtom);
  const forward = () => {
    setStep(step + 1);
  };
  const backward = () => {
    setStep(step - 1);
  };
  return {
    step,
    setStep,
    forward,
    backward,
  };
};

export enum WithdrawToType {
  FIAT = 'fiat',
  CRYPTO = 'crypto',
  COINBASE = 'coinbase',
}

export enum WalletType {
  PHANTOM = 'phantom',
  METAMASK = 'metamask',
  OKX = 'okx',
  RABBY = 'rabby',
  COINBASE = 'coinbase',
}

export const selectedWalletTypeAtom = atom<WalletType>(WalletType.PHANTOM);
export const useSelectedWalletType = () => useAtom(selectedWalletTypeAtom);

export const connectedWalletAddressAtom = atom<string>('');
export const useConnectedWalletAddress = () =>
  useAtom(connectedWalletAddressAtom);

export enum WalletAddressType {
  WALLET = 'wallet',
  INPUT = 'input',
}

export const inputWalletAddressAtom = atom<string>('');
export const useInputWalletAddress = () => useAtom(inputWalletAddressAtom);

export const walletAddressTypeAtom = atom<WalletAddressType | null>(null);
export const useWalletAddressType = () => useAtom(walletAddressTypeAtom);

export const withdrawToTypeAtom = atom<WithdrawToType>(WithdrawToType.FIAT);
export const useWithdrawToType = () => useAtom(withdrawToTypeAtom);

export const selectedTokenAtom = atom<AccountToken | null>(null);
export const useSelectedToken = () => useAtom(selectedTokenAtom);

export const selectedExternalAccountIdAtom = atom<string | null>(null);
export const useSelectedExternalAccountIdAtom = () =>
  useAtom(selectedExternalAccountIdAtom);

export const withdrawValueAtom = atom<TradeCalculatorFormFieldValues>();
export const useWithdrawValueAtom = () => useAtom(withdrawValueAtom);

export const shouldExcuteHandleSendAtom = atom<boolean>(false);
export const useShouldExcuteHandleSendAtom = () =>
  useAtom(shouldExcuteHandleSendAtom);

export const timeoutAtom = atom<NodeJS.Timeout>();
export const useTimeout = () => useAtom(timeoutAtom);

export enum NetworkType {
  BITCOIN = 'bitcoin',
  SOLANA = 'solana',
  HYPERLIQUID = 'hyperliquid',
  HYPEREVM = 'hyperevm',
  ETHEREUM = 'ethereum',
  ARBITRUM = 'arbitrum',
  BASE = 'base',
  BSC = 'bsc',
}

export const selectNetworkTypeAtom = atom<NetworkType>(NetworkType.SOLANA);
export const useSelectNetworkType = () => useAtom(selectNetworkTypeAtom);

export enum SelectTokenView {
  NETWORK = 'network',
  TOKEN = 'token',
}

const selectTokenViewAtom = atom<SelectTokenView>(SelectTokenView.NETWORK);
export const useSelectTokenView = () => useAtom(selectTokenViewAtom);

export enum FiatWithdrawMethod {
  BANK = 'bank',
  COINBASE = 'coinbase',
}

export const fiatWithdrawMethodAtom = atom<FiatWithdrawMethod>(
  FiatWithdrawMethod.BANK,
);
export const useFiatWithdrawMethod = () => useAtom(fiatWithdrawMethodAtom);

export const Coinbase_Offramp_PartnerUserId_Key =
  'coinbase_offramp_partnerUserId';

// Withdraw status indicator
export enum WithdrawStatus {
  IDLE = 'idle',
  WITHDRAWING = 'withdrawing',
  BRIDGING = 'bridging',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export interface WithdrawStatusInfo {
  status: WithdrawStatus;
  currentStep?: number;
  totalSteps?: number;
  message?: string;
  fromChainName?: string;
  toChainName?: string;
  amount?: string;
  token?: string;
}

export const withdrawStatusAtom = atom<WithdrawStatusInfo>({
  status: WithdrawStatus.IDLE,
  currentStep: 0,
  totalSteps: 0,
  message: '',
  fromChainName: '',
  toChainName: '',
  amount: '',
  token: '',
});

export const useWithdrawStatus = () => useAtom(withdrawStatusAtom);

// Withdraw status indicator
export enum BankWithdrawStatus {
  IDLE = 'idle',
  WITHDRAWING = 'withdrawing',
  BRIDGING = 'bridging',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export interface BankWithdrawStatusInfo {
  status: BankWithdrawStatus;
  currentStep?: number;
  totalSteps?: number;
  message?: string;
  fromChainName?: string;
  toChainName?: string;
  amount?: string;
  token?: string;
}

export const bankwithdrawStatusAtom = atom<BankWithdrawStatusInfo>({
  status: BankWithdrawStatus.IDLE,
  currentStep: 0,
  totalSteps: 0,
  message: '',
  fromChainName: '',
  toChainName: '',
  amount: '',
  token: '',
});

export const useBankWithdrawStatus = () => useAtom(bankwithdrawStatusAtom);
