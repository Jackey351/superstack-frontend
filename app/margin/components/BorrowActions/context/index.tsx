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
  COLLATERALS_TOKENS_MAP,
} from './types';
import { useButtonStatus } from './useButtonStatus';
import { useCalculator } from './useCalculator';
import { useSubmit } from './useSubmit';
import { useQueryCrossMarginGeneralInfo } from '@/app/margin/hooks/useQueryCrossMarginGeneralInfo';
import { useAtomValue } from 'jotai';
import { tokenListAtom } from '@/components/ActiveWallet/atoms';
import { usePriceInfo } from './usePriceInfo';
import { AccountTokenChain } from '@/components/ActiveWallet/context/tokenPresets';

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
  const tokenList = useAtomValue(tokenListAtom);
  const borrowableTokens = useMemo(() => {
    return tokenList.filter(
      (token) => token.isHyperPerpsUSDC || token.isHyperSpotUSDC,
    );
  }, [tokenList]);
  const [selectedBorrowTokenId, setSelectedBorrowTokenId] = useState<
    string | null
  >(null);
  const selectedBorrowToken = useMemo(() => {
    return tokenList.find((token) => token.id === selectedBorrowTokenId);
  }, [selectedBorrowTokenId, tokenList]);
  const collateralsTokens = useMemo(() => {
    return tokenList.filter((token) => {
      if (token.isHyperSpotUSDC) {
        return true;
      }
      const supportedCollateral = generalInfo?.supported_collaterals.find(
        (collateral) =>
          COLLATERALS_TOKENS_MAP[collateral] === token.displaySymbol,
      );
      if (supportedCollateral && token.chain === AccountTokenChain.HYPERCORE) {
        return true;
      }
      return false;
    });
  }, [generalInfo?.supported_collaterals, tokenList]);
  const form = useForm<z.infer<typeof borrowActionsSchema>>({
    resolver: zodResolver(borrowActionsSchema),
    defaultValues: defaultValues,
  });
  const calculator = useCalculator({
    form,
    type,
    isOpen,
  });
  const handlers = useSubmit({
    form,
    selectedBorrowToken,
    setIsOpen,
    borrowQuote: calculator.borrowQuote,
    repayQuote: calculator.repayQuote,
  });
  const priceInfo = usePriceInfo({
    generalInfo,
    form,
    isOpen,
  });
  const buttonStatus = useButtonStatus({
    form,
    type,
    repayQuote: calculator.repayQuote,
    collateralsTokens,
  });

  useEffect(() => {
    const token = borrowableTokens.find((t) => t.isHyperSpotUSDC);
    if (token) {
      setSelectedBorrowTokenId((prev) => prev ?? token.id);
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
      priceInfo,
      setSelectedBorrowTokenId,
      borrowableTokens,
      collateralsTokens,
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
    priceInfo,
    borrowableTokens,
    collateralsTokens,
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
