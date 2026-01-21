import { TokenChain } from '@/services/OrderService/types';
import { TransferableToken } from './useTokenList';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { swapSchema } from './schema';
import { useSwap } from './useSwap';
import { useFormHandlers } from './useFormHandlers';
import { useButtonStatus } from './useButtonStatus';
import { useTokenList } from './useTokenList';
import { useHandlers } from './useHandlers';

export enum SwapModalStep {
  Swap = 'Swap',
  SelectToken = 'SelectToken',
}

export type SwapModalContextType = {
  isLoading: boolean;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentStep: SwapModalStep;
  setCurrentStep: (step: SwapModalStep) => void;
  selectedToken: TransferableToken | null;
  setSelectedToken: (token: TransferableToken) => void;
  calculator: ReturnType<typeof useTradeCalculator>;
  form: UseFormReturn<z.infer<typeof swapSchema>>;
} & ReturnType<typeof useSwap> &
  ReturnType<typeof useFormHandlers> &
  ReturnType<typeof useButtonStatus> &
  ReturnType<typeof useTokenList> &
  ReturnType<typeof useHandlers>;

export const defaultContext: SwapModalContextType = {
  isOpen: false,
  setIsOpen: () => {},
  currentStep: SwapModalStep.Swap,
  setCurrentStep: () => {},
  selectedToken: null,
  setSelectedToken: () => {},
  sourceChain: TokenChain.HyperPerps,
  targetChain: TokenChain.HyperCore,
  transferableTokenList: { enabled: [], disabled: [] },
  calculator: {} as ReturnType<typeof useTradeCalculator>,
  form: {} as UseFormReturn<z.infer<typeof swapSchema>>,
  disabled: false,
  payInputHasError: false,
  buttonText: '',
  isLoading: false,
  handlePayInputChange: () => {},
  handlePayQuickAmountClick: () => {},
  handleSwap: async () => {},
  handleFinish: () => {},
  handleSwitchPayMethod: () => {},
  hyperliquidBatchWithdrawAllowanceError: null,
  hyperliquidBatchWithdrawAllowance: undefined,
  fromAccount: undefined,
  toAccount: undefined,
  handleSelectFromAccount: () => {},
  handleSelectToAccount: () => {},
  handleSelectSourceChain: () => {},
  handleSelectTargetChain: () => {},
  handleSwitchPayReceive: () => {},
};
