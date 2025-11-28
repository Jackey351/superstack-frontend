import { Dispatch, SetStateAction } from 'react';
import { VaultActionsToken } from './useTokenList';
import { UseFormReturn } from 'react-hook-form';
import { vaultActionsSchema } from '../schema';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';
import { z } from 'zod';

export enum VaultActionsType {
  Create = 'Create',
  Deposit = 'Deposit',
  Withdraw = 'Withdraw',
  Stake = 'Stake',
  Unstake = 'Unstake',
  WithdrawToSpot = 'WithdrawToSpot',
  HyperbeatDeposit = 'HyperbeatDeposit',
  HyperbeatWithdraw = 'HyperbeatWithdraw',
}
export enum VaultActionsStep {
  Start = 'Start',
  SelectToken = 'SelectToken',
  SelectDestinationToken = 'SelectDestinationToken',
  SelectVault = 'SelectVault',
  SelectValidator = 'SelectValidator',
  EditDescription = 'EditDescription',
  Finish = 'Finish',
}

export interface VaultActionsContextType {
  type: VaultActionsType;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentStep: VaultActionsStep;
  setCurrentStep: Dispatch<SetStateAction<VaultActionsStep>>;
  selectedVaultAddress: string | null;
  setSelectedVaultAddress: (vaultAddress: string) => void;
  selectedValidatorAddress: string | null;
  setSelectedValidatorAddress: (validatorAddress: string) => void;
  form: UseFormReturn<z.infer<typeof vaultActionsSchema>>;
  calculator: ReturnType<typeof useTradeCalculator>;
  selectedToken: VaultActionsToken | null;
  setSelectedToken: (token: VaultActionsToken) => void;
  selectedDestinationToken: VaultActionsToken | null;
  setSelectedDestinationToken: (token: VaultActionsToken) => void;
  availableTokenList: VaultActionsToken[];
  hyperbeatWithdrawDestinationTokenList: VaultActionsToken[];
  stepIsValid: boolean;
  hyperbeatWithdrawType: 'instant' | 'classic';
  setHyperbeatWithdrawType: (type: 'instant' | 'classic') => void;
}

export const defaultContextValues: VaultActionsContextType = {
  type: VaultActionsType.Create,
  isOpen: false,
  setIsOpen: () => {},
  currentStep: VaultActionsStep.Start,
  setCurrentStep: () => {},
  selectedVaultAddress: null,
  setSelectedVaultAddress: () => {},
  selectedValidatorAddress: null,
  setSelectedValidatorAddress: () => {},
  form: {} as UseFormReturn<z.infer<typeof vaultActionsSchema>>,
  calculator: {} as ReturnType<typeof useTradeCalculator>,
  selectedToken: null,
  setSelectedToken: () => {},
  selectedDestinationToken: null,
  setSelectedDestinationToken: () => {},
  availableTokenList: [],
  hyperbeatWithdrawDestinationTokenList: [],
  stepIsValid: false,
  hyperbeatWithdrawType: 'instant',
  setHyperbeatWithdrawType: () => {},
};
