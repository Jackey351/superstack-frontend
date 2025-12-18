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
  BaseToken,
  TokenChain,
  TokenView,
} from '@/services/OrderService/types';
import {
  BorrowActionsType,
  BorrowActionsContextType,
  defaultContextValues,
} from './types';
import { useButtonStatus } from './useButtonStatus';
import { TradingTokenParams } from '@/services/OrderService/hooks/useToken/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { BASE_TOKEN_LIST } from '@/services/OrderService/hooks/useToken/baseToken/baseTokenList';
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
  collateralToken?: TradingTokenParams;
  borrowToken?: BaseToken;
}> = ({ children, isOpen, type, setIsOpen, collateralToken, borrowToken }) => {
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();
  const { data: openPositionsResponse, isLoading: isLoadingOpenPositions } =
    useQueryCrossMarginOpenPositions();
  const currentPosition = useMemo(() => {
    return undefined;
    // return openPositionsResponse?.positions?.[0];
  }, [openPositionsResponse]);
  const tokenList = useAtomValue(tokenListAtom);
  const [repaySelectedTokenId, setRepaySelectedTokenId] = useState<
    string | null
  >(null);
  const repaySelectedToken = useMemo(() => {
    return tokenList.find((token) => token.id === repaySelectedTokenId);
  }, [repaySelectedTokenId, tokenList]);
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const [selectedCollateralToken, setSelectedCollateralToken] =
    useState<TokenView | null>(null);
  const [selectedBorrowToken, setSelectedBorrowToken] =
    useState<TokenView | null>(null);
  const form = useForm<z.infer<typeof borrowActionsSchema>>({
    resolver: zodResolver(borrowActionsSchema),
    defaultValues: defaultValues,
  });
  const calculator = useCalculator({
    form,
    type,
    currentPosition,
    selectedCollateralToken,
    isOpen,
  });
  const handlers = useSubmit({
    form,
    type,
    selectedCollateralToken,
    selectedBorrowToken,
    setIsOpen,
    borrowQuote: calculator.borrowQuote,
    repayQuote: calculator.repayQuote,
    currentPosition,
    repaySelectedToken,
  });
  const priceInfo = usePriceInfo({
    selectedCollateralToken,
    generalInfo,
    currentPosition,
    form,
    isOpen,
  });
  const buttonStatus = useButtonStatus({
    form,
    type,
    selectedCollateralToken,
    currentPosition,
    priceInfo,
    generalInfo,
    borrowQuote: calculator.borrowQuote,
    repayQuote: calculator.repayQuote,
  });

  useEffect(() => {
    if (!collateralToken || collateralToken.chain !== TokenChain.HyperCore) {
      return;
    }
    const token = getHyperliquidCoinInfo({
      pairName: collateralToken.pairName,
      universeName: collateralToken.universeName,
      chain: TokenChain.HyperCore,
      hyperCoreMarketData,
      spotBalances: hyperliquidUserData?.spotBalances ?? [],
    });
    if (token) {
      setSelectedCollateralToken(token);
    }
  }, [collateralToken, hyperCoreMarketData, hyperliquidUserData?.spotBalances]);
  useEffect(() => {
    if (!borrowToken) {
      return;
    }
    const token = BASE_TOKEN_LIST.find((t) => t.id === borrowToken);
    if (token) {
      setSelectedBorrowToken({ ...token, isTruelyResolved: true });
    }
  }, [borrowToken]);

  const values = useMemo(() => {
    return {
      type,
      isOpen,
      setIsOpen,
      form,
      calculator,
      handlers,
      buttonStatus,
      selectedCollateralToken,
      selectedBorrowToken,
      generalInfo,
      isLoadingGeneralInfo,
      openPositionsResponse,
      isLoadingOpenPositions,
      currentPosition,
      repaySelectedToken,
      setRepaySelectedTokenId,
      priceInfo,
    };
  }, [
    type,
    isOpen,
    setIsOpen,
    form,
    calculator,
    handlers,
    buttonStatus,
    selectedCollateralToken,
    selectedBorrowToken,
    generalInfo,
    isLoadingGeneralInfo,
    openPositionsResponse,
    isLoadingOpenPositions,
    currentPosition,
    repaySelectedToken,
    setRepaySelectedTokenId,
    priceInfo,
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
