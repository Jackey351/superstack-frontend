import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { borrowActionsSchema, defaultValues } from '../schema';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BorrowActionsType,
  BorrowActionsContextType,
  defaultContextValues,
} from './types';
import { useButtonStatus } from './useButtonStatus';
import { useCalculator } from './useCalculator';
import { useSubmit } from './useSubmit';
import { useQueryCrossMarginGeneralInfo } from '@/app/credit/hooks/useQueryCrossMarginGeneralInfo';
import { useQueryCrossMarginOpenPositions } from '@/app/credit/hooks/useQueryCrossMarginOpenPositions';
import { useAtomValue } from 'jotai';
import { tokenListAtom } from '@/components/ActiveWallet/atoms';
import { usePriceInfo } from './usePriceInfo';

export const MIN_BORROW_AMOUNT = 20;

export const BorrowActionsContext =
  createContext<BorrowActionsContextType>(defaultContextValues);

export const BorrowActionsProvider: FC<{
  children: ReactNode;
  isOpen: boolean;
  type: BorrowActionsType;
  setIsOpen: (isOpen: boolean) => void;
}> = ({ children, isOpen, type, setIsOpen }) => {
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();
  const { data: openPositionsResponse, isLoading: isLoadingOpenPositions } =
    useQueryCrossMarginOpenPositions();
  const currentPosition = useMemo(() => {
    return undefined;
    // return openPositionsResponse?.positions?.[0];
  }, []);
  const tokenList = useAtomValue(tokenListAtom);
  const borrowableTokens = useMemo(() => {
    return tokenList.filter(
      (token) => token.isHyperPerpsUSDC || token.isHyperSpotUSDC,
    );
  }, [tokenList]);
  const [selectedRepayTokenId, setSelectedRepayTokenId] = useState<
    string | null
  >(null);
  const selectedRepayToken = useMemo(() => {
    return tokenList.find((token) => token.id === selectedRepayTokenId);
  }, [selectedRepayTokenId, tokenList]);
  const [selectedBorrowTokenId, setSelectedBorrowTokenId] = useState<
    string | null
  >(null);
  const selectedBorrowToken = useMemo(() => {
    return tokenList.find((token) => token.id === selectedBorrowTokenId);
  }, [selectedBorrowTokenId, tokenList]);
  const form = useForm<z.infer<typeof borrowActionsSchema>>({
    resolver: zodResolver(borrowActionsSchema),
    defaultValues: defaultValues,
  });
  const calculator = useCalculator({
    form,
    type,
    currentPosition,
    isOpen,
  });
  const handlers = useSubmit({
    form,
    type,
    selectedBorrowToken,
    setIsOpen,
    borrowQuote: calculator.borrowQuote,
    repayQuote: calculator.repayQuote,
    currentPosition,
    selectedRepayToken,
  });
  const priceInfo = usePriceInfo({
    generalInfo,
    currentPosition,
    form,
    isOpen,
  });
  const buttonStatus = useButtonStatus({
    form,
    type,
    currentPosition,
    priceInfo,
    generalInfo,
    borrowQuote: calculator.borrowQuote,
    repayQuote: calculator.repayQuote,
  });

  useEffect(() => {
    const token = borrowableTokens.find((t) => t.isHyperPerpsUSDC);
    if (token) {
      setSelectedBorrowTokenId((prev) => prev ?? token.id);
      setSelectedRepayTokenId((prev) => prev ?? token.id);
    }
  }, [borrowableTokens]);

  const values = useMemo(() => {
    return {
      type,
      isOpen,
      setIsOpen,
      form,
      calculator,
      handlers,
      buttonStatus,
      selectedBorrowToken,
      generalInfo,
      isLoadingGeneralInfo,
      openPositionsResponse,
      isLoadingOpenPositions,
      currentPosition,
      selectedRepayToken,
      setSelectedRepayTokenId,
      priceInfo,
      setSelectedBorrowTokenId,
      borrowableTokens,
    };
  }, [
    type,
    isOpen,
    setIsOpen,
    form,
    calculator,
    handlers,
    buttonStatus,
    selectedBorrowToken,
    generalInfo,
    isLoadingGeneralInfo,
    openPositionsResponse,
    isLoadingOpenPositions,
    currentPosition,
    selectedRepayToken,
    setSelectedRepayTokenId,
    priceInfo,
    borrowableTokens,
  ]);

  return (
    <BorrowActionsContext.Provider value={values}>
      {children}
    </BorrowActionsContext.Provider>
  );
};

export const useBorrowActionsContext = () => {
  return useContext(BorrowActionsContext);
};
