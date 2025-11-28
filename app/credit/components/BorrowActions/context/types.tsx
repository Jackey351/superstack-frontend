import { TokenView } from '@/services/OrderService/types';
import { useCalculator } from './useCalculator';
import { useButtonStatus } from './useButtonStatus';
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useSubmit } from './useSubmit';
import {
  CrossMarginGeneralInfoResponse,
  UserOpenPositionsResponse,
} from 'superstack-wallet-sdk';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { usePriceInfo } from './usePriceInfo';

export enum BorrowActionsType {
  Borrow = 'Borrow',
  Repay = 'Repay',
  Adjust = 'Adjust',
}

export interface BorrowActionsContextType {
  generalInfo: CrossMarginGeneralInfoResponse | undefined;
  isLoadingGeneralInfo: boolean;
  openPositionsResponse: UserOpenPositionsResponse | undefined;
  isLoadingOpenPositions: boolean;
  currentPosition: UserOpenPositionsResponse['positions'][number] | undefined;
  repaySelectedToken: AccountToken | undefined;
  setRepaySelectedTokenId: (tokenId: string | null) => void;
  type: BorrowActionsType;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  handlers: ReturnType<typeof useSubmit>;
  selectedCollateralToken: TokenView | null;
  selectedBorrowToken: TokenView | null;
  calculator: ReturnType<typeof useCalculator>;
  buttonStatus: ReturnType<typeof useButtonStatus>;
  priceInfo: ReturnType<typeof usePriceInfo>;
}

export const defaultContextValues: BorrowActionsContextType = {
  generalInfo: undefined,
  isLoadingGeneralInfo: false,
  openPositionsResponse: undefined,
  isLoadingOpenPositions: false,
  currentPosition: undefined,
  repaySelectedToken: undefined,
  setRepaySelectedTokenId: () => {},
  type: BorrowActionsType.Borrow,
  isOpen: false,
  setIsOpen: () => {},
  form: {} as UseFormReturn<z.infer<typeof borrowActionsSchema>>,
  handlers: {} as ReturnType<typeof useSubmit>,
  selectedCollateralToken: null,
  selectedBorrowToken: null,
  calculator: {} as ReturnType<typeof useCalculator>,
  buttonStatus: {
    disabled: false,
    buttonText: '',
    payInputHasError: false,
    receiveInputHasError: false,
    isCreditUnavailable: false,
  },
  priceInfo: {} as ReturnType<typeof usePriceInfo>,
};
