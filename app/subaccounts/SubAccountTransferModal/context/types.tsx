import { Dispatch, SetStateAction } from 'react';
import { SubAccountTransferToken } from './useTokenList';
import { UseFormReturn } from 'react-hook-form';
import { subAccountTransferSchema } from '../schema';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';
import { z } from 'zod';
import { SubAccountTransferAccount } from './useAccountList';

export enum SubAccountTransferStep {
  Start = 'Start',
  SelectToken = 'SelectToken',
  SelectAccount = 'SelectAccount',
}
export enum SubAccountTransferType {
  Deposit = 'Deposit',
  Withdraw = 'Withdraw',
}

export interface SubAccountTransferContextType {
  type: SubAccountTransferType;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isLoadingHyperliquidUserData: boolean;
  currentStep: SubAccountTransferStep;
  setCurrentStep: Dispatch<SetStateAction<SubAccountTransferStep>>;
  selectedAccountAddress: `0x${string}` | null;
  setSelectedAccountAddress: (accountAddress: `0x${string}`) => void;
  selectedAccountIndex: number;
  setSelectedAccountIndex: (accountIndex: number) => void;
  form: UseFormReturn<z.infer<typeof subAccountTransferSchema>>;
  calculator: ReturnType<typeof useTradeCalculator>;
  selectedToken: SubAccountTransferToken | null;
  setSelectedToken: (token: SubAccountTransferToken) => void;
  availableTokenList: SubAccountTransferToken[];
  accountList: SubAccountTransferAccount[];
  buttonStatus: {
    disabled: boolean;
    buttonText: string;
  };
}

export const defaultContextValues: SubAccountTransferContextType = {
  type: SubAccountTransferType.Deposit,
  isOpen: false,
  setIsOpen: () => {},
  isLoadingHyperliquidUserData: true,
  currentStep: SubAccountTransferStep.Start,
  setCurrentStep: () => {},
  selectedAccountAddress: null,
  setSelectedAccountAddress: () => {},
  selectedAccountIndex: 0,
  setSelectedAccountIndex: () => {},
  form: {} as UseFormReturn<z.infer<typeof subAccountTransferSchema>>,
  calculator: {} as ReturnType<typeof useTradeCalculator>,
  selectedToken: null,
  setSelectedToken: () => {},
  availableTokenList: [],
  accountList: [],
  buttonStatus: {
    disabled: false,
    buttonText: '',
  },
};
