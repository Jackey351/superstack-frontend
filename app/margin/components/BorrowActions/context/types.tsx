import { useCalculator } from './useCalculator';
import { useButtonStatus } from './useButtonStatus';
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useSubmit } from './useSubmit';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { usePriceInfo } from './usePriceInfo';
import { GeneralInfoResponse } from '@/api/crossMargin';

export enum BorrowActionsType {
  Borrow = 'Borrow',
  Repay = 'Repay',
}

export interface BorrowActionsContextType {
  generalInfo: GeneralInfoResponse | undefined;
  isLoadingGeneralInfo: boolean;
  type: BorrowActionsType;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  handlers: ReturnType<typeof useSubmit>;
  selectedBorrowToken: AccountToken | undefined;
  setSelectedBorrowTokenId: (tokenId: string | null) => void;
  calculator: ReturnType<typeof useCalculator>;
  buttonStatus: ReturnType<typeof useButtonStatus>;
  priceInfo: ReturnType<typeof usePriceInfo>;
  borrowableTokens: AccountToken[];
  collateralsTokens: AccountToken[];
}

export const defaultContextValues: BorrowActionsContextType = {
  generalInfo: undefined,
  isLoadingGeneralInfo: false,
  type: BorrowActionsType.Borrow,
  isOpen: false,
  setIsOpen: () => {},
  form: {} as UseFormReturn<z.infer<typeof borrowActionsSchema>>,
  handlers: {} as ReturnType<typeof useSubmit>,
  selectedBorrowToken: undefined,
  setSelectedBorrowTokenId: () => {},
  calculator: {} as ReturnType<typeof useCalculator>,
  buttonStatus: {
    disabled: false,
    buttonText: '',
    payInputHasError: false,
    receiveInputHasError: false,
  },
  priceInfo: {} as ReturnType<typeof usePriceInfo>,
  borrowableTokens: [],
  collateralsTokens: [],
};

export const COLLATERALS_TOKENS_MAP: Record<string, string> = {
  USDT: 'USDT0',
  USDE: 'USDE',
  USDH: 'USDH',
  BTC: 'BTC',
  ETH: 'ETH',
  SOL: 'SOL',
  HYPE: 'HYPE',
};
