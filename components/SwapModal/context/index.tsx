import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useForm, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useTradeCalculator,
  UseTradeCalculatorParams,
} from '@/services/OrderService/hooks/use-trade-calculator';
import { useSwap } from './useSwap';
import { useButtonStatus } from './useButtonStatus';
import { useFormHandlers } from './useFormHandlers';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { OrderType } from '@/services/OrderService/types';
import { TransferableToken, useTokenList } from './useTokenList';
import { swapSchema, defaultValues } from './schema';
import { z } from 'zod';
import { SwapModalStep, SwapModalContextType, defaultContext } from './types';
import { useHandlers } from './useHandlers';

export const SwapModalContext =
  createContext<SwapModalContextType>(defaultContext);

export const SwapModalProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(SwapModalStep.Swap);

  const [selectedToken, setSelectedToken] = useState<TransferableToken | null>(
    null,
  );

  const form = useForm<z.infer<typeof swapSchema>>({
    resolver: zodResolver(swapSchema),
    defaultValues: defaultValues,
  });
  const useTradeCalculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    return {
      tokenId: selectedToken?.id ?? '',
      source: 'SwapModal',
      isOpenPosition: true,
      orderType: OrderType.MARKET,
      leverage: 1,
      payMarketPriceInUSD: selectedToken?.priceInUSD ?? 0,
      payMarketMarketCapInUSD: '1',
      form: form as unknown as UseFormReturn<TradeCalculatorFormFieldValues>,
      payBalanceAmountInNative:
        selectedToken?.withdrawableAmountInNative ?? '0',
      receiveBalanceAmountInNative: '0',
      payDecimals: selectedToken?.decimals ?? 0,
      receiveMarketPriceInUSD: 0,
      receiveMarketMarketCapInUSD: '1',
      receiveDecimals: 0,
      customFormatter: {},
    };
  }, [form, selectedToken]);
  const calculator = useTradeCalculator(useTradeCalculatorParams);
  const calculatorRef = useRef(calculator);

  const handleSetSelectedToken = useCallback((token: TransferableToken) => {
    setSelectedToken(token);
  }, []);

  const handlers = useHandlers({
    selectedToken,
    isOpen,
  });

  const tokenList = useTokenList({
    fromAccountAddress: handlers.fromAccount?.address,
    toAccountAddress: handlers.toAccount?.address,
    fromChain: handlers.sourceChain,
    toChain: handlers.targetChain,
    isOpen,
  });

  const formHandlers = useFormHandlers({
    calculator,
    selectedToken,
    form,
  });
  const buttonStatus = useButtonStatus({
    form,
    selectedToken,
    sourceChain: handlers.sourceChain,
    targetChain: handlers.targetChain,
    fromAccount: handlers.fromAccount,
    toAccount: handlers.toAccount,
    isLoading,
  });
  const swap = useSwap({
    form,
    selectedToken,
    fromAccount: handlers.fromAccount,
    toAccount: handlers.toAccount,
    disabled: buttonStatus.disabled,
    setIsLoading,
    sourceChain: handlers.sourceChain,
    targetChain: handlers.targetChain,
  });

  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);
  useEffect(() => {
    setSelectedToken((prev) => {
      let newToken = prev;
      if (prev) {
        newToken =
          tokenList.transferableTokenList.enabled.find(
            (token) => token.id === prev.id,
          ) ?? prev;
      } else {
        const defaultToken =
          tokenList.transferableTokenList.enabled.find(
            (token) => token.isHyperPerpsUSDC,
          ) ??
          tokenList.transferableTokenList.enabled.find(
            (token) => token.isHyperSpotUSDC,
          ) ??
          tokenList.transferableTokenList.enabled.find(
            (token) => token.isLighterPerpsUSDC,
          );
        newToken = defaultToken ?? null;
      }
      return newToken;
    });
  }, [tokenList]);

  // useEffect(() => {
  //   form.setValue(
  //     'core.pay.priceInUSD',
  //     (selectedPayToken?.usdPrice ?? 0).toString(),
  //   );
  // }, [selectedPayToken, form]);
  // useEffect(() => {
  //   form.setValue(
  //     'core.receive.priceInUSD',
  //     (selectedReceiveToken?.usdPrice ?? 0).toString(),
  //   );
  // }, [selectedReceiveToken, form]);
  useEffect(() => {
    if (
      selectedToken &&
      tokenList.transferableTokenList.disabled.find(
        (token) => token.id === selectedToken.id,
      )
    ) {
      setSelectedToken(tokenList.transferableTokenList.enabled[0] ?? null);
    }
  }, [selectedToken, tokenList.transferableTokenList]);
  useEffect(() => {
    const openSwapModal = () => {
      setIsOpen(true);
    };
    window.addEventListener('open-swap-modal', openSwapModal);
    return () => {
      window.removeEventListener('open-swap-modal', openSwapModal);
    };
  }, []);
  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(SwapModalStep.Swap);
      calculatorRef.current.handlePayAmountInUSDChange({
        value: '',
      });
    }
  }, [isOpen]);

  return (
    <SwapModalContext.Provider
      value={{
        isOpen,
        setIsOpen,
        currentStep,
        setCurrentStep,
        selectedToken,
        setSelectedToken: handleSetSelectedToken,
        calculator,
        form,
        isLoading,
        ...handlers,
        ...swap,
        ...formHandlers,
        ...buttonStatus,
        ...tokenList,
      }}
    >
      {children}
    </SwapModalContext.Provider>
  );
};

export const useSwapContext = () => {
  const context = useContext(SwapModalContext);
  if (!context) {
    throw new Error('useSwapContext must be used within a SwapModalProvider');
  }
  return context;
};
