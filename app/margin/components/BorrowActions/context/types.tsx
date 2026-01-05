/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCalculator } from './useCalculator';
import { useButtonStatus } from './useButtonStatus';
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useSubmit } from './useSubmit';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { usePriceInfo } from './usePriceInfo';

export enum BorrowActionsType {
  Borrow = 'Borrow',
  Repay = 'Repay',
}

export interface BorrowActionsContextType {
  generalInfo: any | undefined;
  isLoadingGeneralInfo: boolean;
  openPositionsResponse: any | undefined;
  isLoadingOpenPositions: boolean;
  currentPosition: any | undefined;
  selectedRepayToken: AccountToken | undefined;
  setSelectedRepayTokenId: (tokenId: string | null) => void;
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
}

export const defaultContextValues: BorrowActionsContextType = {
  generalInfo: undefined,
  isLoadingGeneralInfo: false,
  openPositionsResponse: undefined,
  isLoadingOpenPositions: false,
  currentPosition: undefined,
  selectedRepayToken: undefined,
  setSelectedRepayTokenId: () => {},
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
    isCreditUnavailable: false,
  },
  priceInfo: {} as ReturnType<typeof usePriceInfo>,
  borrowableTokens: [],
};
