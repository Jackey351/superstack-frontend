import { fetchEstimateBridgeTime } from '@/api/bridge';
import { atom, useAtom, useSetAtom } from 'jotai';
import { useEffect, useRef } from 'react';
import {
  FromChainOptions,
  FromChainOptionsByLighter,
  TokenInfoList,
} from './chainConfig';
import { ChainType } from './chainConfig';

// Modal states
export const depositModalOpenAtom = atom<boolean>(false);
export const useDepositModalOpen = () => useAtom(depositModalOpenAtom);

export const bankDepositModalOpenAtom = atom<boolean>(false);
export const useBankDepositModalOpen = () => useAtom(bankDepositModalOpenAtom);

// Wallet connection states
export enum WalletType {
  PHANTOM = 'phantom',
  METAMASK = 'metamask',
  OKX = 'okx',
  RABBY = 'rabby',
  COINBASE = 'coinbase',
}

export enum DepositStep {
  DEPOSIT_FROM = 'deposit_from',
  DEPOSIT_FROM_CRYPTO = 'deposit_from_crypto',
  WALLET_SELECTION = 'wallet_selection',
  SELECT_NETWORK = 'select_network',
  SELECT_NETWORK_V2 = 'select_network_v2',
  DEPOSIT = 'deposit',
  QRCODE = 'qrcode',
  NOAH = 'noah',
  BRIDGE = 'bridge',
  SELECT_TOKEN = 'select_token',
  CARD_DEPOSIT = 'card_deposit',
  SELECT_PROVIDER = 'select_provider',
}

export enum NoahStep {
  ONBOARDING = 'onboarding',
  SELECT_ID = 'select_id',
  UPLOAD_ID = 'upload_id',
  LIVENESS_CHECK = 'liveliness_check',
  PERSONAL_DETAILS = 'personal_details',
  QUESTIONNAIRE = 'questionnaire',
  PHONE_VERIFICATION = 'phone_verification',
  VERIFICATION_CODE = 'verification_code',
  VIRTUAL_BANK_ACCOUNTS = 'virtual_bank_accounts',
}

export enum NetworkV2 {
  'Hypercore' = 'Hypercore',
  'Lighter' = 'Lighter',
}

export enum PaymentRail {
  'ACH_PUSH' = 'ach_push',
  'WIRE' = 'wire',
}

export enum BridgeStep {
  LOADING = 'loading',
  START = 'start',
  BASE_INFO = 'base_info',
  ONBOARDING = 'onboarding',
  VERIFY_IDENTITY = 'verify_identity',
  SELECT_ID = 'select_id',
  UPLOAD_ID = 'upload_id',
  LIVENESS_CHECK = 'liveliness_check',
  PERSONAL_DETAILS = 'personal_details',
  QUESTIONNAIRE = 'questionnaire',
  PHONE_VERIFICATION = 'phone_verification',
  VERIFICATION_CODE = 'verification_code',
  CHOOSE_METHOD = 'choose_method',
  VIRTUAL_BANK_ACCOUNTS = 'virtual_bank_accounts',
}

export const NoahStepTitle = {
  [NoahStep.SELECT_ID]: 'Select ID',
  [NoahStep.UPLOAD_ID]: 'Upload',
  [NoahStep.LIVENESS_CHECK]: 'Liveness Check',
  [NoahStep.PERSONAL_DETAILS]: 'Personal Details',
  [NoahStep.QUESTIONNAIRE]: 'Questionnaire',
  [NoahStep.PHONE_VERIFICATION]: 'Phone Verification',
  [NoahStep.VERIFICATION_CODE]: 'Verification Code',
  [NoahStep.VIRTUAL_BANK_ACCOUNTS]: 'Virtual Bank Accounts',
};

export enum NoahIdType {
  NATIONAL_ID = 'National ID',
  DRIVING_LICENSE = 'Driver License',
  PASSPORT = 'Passport',
}

export const depositStepAtom = atom<DepositStep>(DepositStep.DEPOSIT_FROM);
export const useDepositStep = () => useAtom(depositStepAtom);

export const networkV2Atom = atom<NetworkV2>(NetworkV2.Hypercore);
export const useNetworkV2 = () => useAtom(networkV2Atom);

export const noahStepAtom = atom<NoahStep | null>(null);
export const useNoahStep = () => useAtom(noahStepAtom);

export const paymentRailAtom = atom<PaymentRail | null>(null);
export const usePaymentRail = () => useAtom(paymentRailAtom);

export const bridgeStepAtom = atom<BridgeStep | null>(null);
export const useBridgeStep = () => useAtom(bridgeStepAtom);

export const noahIdTypeAtom = atom<NoahIdType>(NoahIdType.NATIONAL_ID);
export const useNoahIdType = () => useAtom(noahIdTypeAtom);

export const connectedWalletTypeAtom = atom<WalletType | null>(null);
export const useConnectedWalletType = () => useAtom(connectedWalletTypeAtom);

export const targetChainAtom = atom<ChainType>(ChainType.HYPERCORE); // default to hypercore
export const useTargetChain = () => useAtom(targetChainAtom);

// Chain selection
export const selectedChainAtom = atom<ChainType>(ChainType.ARBITRUM);
// export const selectedChainAtom = atom<ChainType>(ChainType.SOLANA);
export const useSelectedChain = () => useAtom(selectedChainAtom);

export const hyperunitAddressAtom = atom<string>();

export const selectedChainDetailAtom = atom((get) => {
  const selectedChain = get(selectedChainAtom);
  const networkV2 = get(networkV2Atom);
  return (
    networkV2 === NetworkV2.Hypercore
      ? FromChainOptions
      : FromChainOptionsByLighter
  ).find((option) => option.id === selectedChain);
});

export const selectedTokenListAtom = atom((get) => {
  const selectedChainDetail = get(selectedChainDetailAtom);
  return selectedChainDetail?.tokenList.map((token) => {
    const tokenDetail = TokenInfoList.find(
      (option) => option.symbol === token?.symbol,
    );
    return {
      chain: selectedChainDetail?.id,
      address: 'address' in token ? token.address : '',
      ...token,
      ...tokenDetail,
    };
  });
});

export const selectedTokenIdAtom = atom<string>('');

export const selectedTokenInfoAtom = atom((get) => {
  const selectedTokenList = get(selectedTokenListAtom);
  const selectedTokenId = get(selectedTokenIdAtom);
  const selectedToken = selectedTokenList?.find(
    (token) => token.id === selectedTokenId,
  );
  return selectedToken ?? selectedTokenList?.[0];
});

// Wallet addresses
export const phantomAddressAtom = atom<string>('');
export const usePhantomAddress = () => useAtom(phantomAddressAtom);

export const metamaskAddressAtom = atom<string>('');
export const useMetamaskAddress = () => useAtom(metamaskAddressAtom);

export const selectedProviderNameAtom = atom<string | null>('Moonpay');
export const useSelectedProviderName = () => useAtom(selectedProviderNameAtom);

export const userSelectedProviderNameAtom = atom<string | null>('');
export const useUserSelectedProviderName = () =>
  useAtom(userSelectedProviderNameAtom);

export const isBridgeBalanceInsufficientAtom = atom<boolean | null>(false);
export const useIsBridgeBalanceInsufficientAtom = () =>
  useAtom(isBridgeBalanceInsufficientAtom);

// Deposit amount
export const depositAmountAtom = atom<string>('0');
export const useDepositAmount = () => useAtom(depositAmountAtom);

// Get active wallet address based on connected wallet
export const activeWalletAddressAtom = atom<string>('');
export const useActiveWalletAddress = () => useAtom(activeWalletAddressAtom);

// Wallet generation counter to handle wallet switching race conditions
export const walletGenerationAtom = atom<number>(0);
export const useWalletGeneration = () => useAtom(walletGenerationAtom);

// Reset function to clear modal state
export const useResetDepositModal = () => {
  const [, setDepositStep] = useDepositStep();
  const [, setConnectedWalletType] = useConnectedWalletType();
  const [, setPhantomAddress] = usePhantomAddress();
  const [, setMetamaskAddress] = useMetamaskAddress();
  const setSelectedTokenId = useSetAtom(selectedTokenIdAtom);
  const [, setDepositAmount] = useDepositAmount();
  const [, setActiveWalletAddress] = useActiveWalletAddress();

  return () => {
    setDepositStep(DepositStep.DEPOSIT_FROM);
    setConnectedWalletType(null);
    setPhantomAddress('');
    setMetamaskAddress('');
    setSelectedTokenId('');
    setDepositAmount('0');
    setActiveWalletAddress('');
    // Note: Don't increment generation here - only when wallet actually changes
  };
};

const EstimateHandleTime = 10; // Estimated processing time
export const estimateBridgeTimeAtom = atom<number>(0);
export const useEstimateBridgeTime = () => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [estimateBridgeTime, setEstimateBridgeTime] = useAtom(
    estimateBridgeTimeAtom,
  );
  useEffect(() => {
    const fetchTime = async () => {
      const res = await fetchEstimateBridgeTime();
      setEstimateBridgeTime(res.eta + EstimateHandleTime);
    };
    fetchTime();
    intervalRef.current = setInterval(fetchTime, 10_000);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [setEstimateBridgeTime]);
  return estimateBridgeTime;
};

// Deposit status indicator
export enum DepositStatus {
  IDLE = 'idle',
  SIGNING = 'signing',
  DEPOSITING = 'depositing',
  BRIDGING = 'bridging',
  APPROVING = 'approving',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export interface DepositStatusInfo {
  status: DepositStatus;
  currentStep?: number;
  totalSteps?: number;
  message?: string;
  fromChainName?: string;
  toChainName?: string;
  amount?: string;
  token?: string;
}

export const depositStatusAtom = atom<DepositStatusInfo>({
  status: DepositStatus.IDLE,
  currentStep: 0,
  totalSteps: 0,
  message: '',
  fromChainName: '',
  toChainName: '',
  amount: '',
  token: '',
});

export const useDepositStatus = () => useAtom(depositStatusAtom);
