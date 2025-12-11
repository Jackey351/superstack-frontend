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
import {
  AccountToken,
  useAccountTokenList,
} from '@/components/ActiveWallet/context/useAccountTokenList';
import { useForm, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useTradeCalculator,
  UseTradeCalculatorParams,
} from '@/services/OrderService/hooks/use-trade-calculator';
import { useSwap } from './useSwap';
import { useButtonStatus } from './useButtonStatus';
import { useHandlers } from './useHandlers';
import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
  TradeCalculatorFormFieldValues,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { OrderType } from '@/services/OrderService/types';
import { ChainType } from '../DepositModal/store';

export enum SwapModalStep {
  Swap = 'Swap',
  SelectToken = 'SelectToken',
}
export const SwapModalContext = createContext<
  {
    isLoading: boolean;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    currentStep: SwapModalStep;
    setCurrentStep: (step: SwapModalStep) => void;
    selectedPayToken: AccountToken | null;
    setSelectedPayToken: (token: AccountToken) => void;
    sourceChain: ChainType;
    setSourceChain: (chainType: ChainType) => void;
    targetChain: ChainType;
    setTargetChain: (chainType: ChainType) => void;
    selectedReceiveToken: AccountToken | null;
    setSelectedReceiveToken: (token: AccountToken) => void;
    handleSwitchPayReceive: (e: React.MouseEvent) => void;
    swapableTokenList: AccountToken[];
    calculator: ReturnType<typeof useTradeCalculator>;
    form: UseFormReturn<TradeCalculatorFormFieldValues>;
    tokenSelectSide: 'pay' | 'receive';
    setTokenSelectSide: (side: 'pay' | 'receive') => void;
  } & ReturnType<typeof useSwap> &
    ReturnType<typeof useHandlers> &
    ReturnType<typeof useButtonStatus>
>({
  isOpen: false,
  setIsOpen: () => {},
  currentStep: SwapModalStep.Swap,
  setCurrentStep: () => {},
  selectedPayToken: null,
  setSelectedPayToken: () => {},
  sourceChain: ChainType.HYPERCORE,
  setSourceChain: () => {},
  targetChain: ChainType.HYPERCORE_SPOT,
  setTargetChain: () => {},
  selectedReceiveToken: null,
  setSelectedReceiveToken: () => {},
  swapableTokenList: [],
  calculator: {} as ReturnType<typeof useTradeCalculator>,
  form: {} as UseFormReturn<TradeCalculatorFormFieldValues>,
  payMethod: 'native',
  receiveMethod: 'native',
  txError: undefined,
  disabled: false,
  payInputHasError: false,
  receiveInputHasError: false,
  buttonText: '',
  isLoading: false,
  txResult: { txId: '', chain: 'solana' },
  showResult: false,
  handlePayInputChange: () => {},
  handleReceiveInputChange: () => {},
  handlePayQuickAmountClick: () => {},
  handleReceiveQuickAmountClick: () => {},
  handleSwap: async () => {},
  handleFinish: () => {},
  handleSwitchPayReceive: () => {},
  handleSwitchPayMethod: () => {},
  handleSwitchReceiveMethod: () => {},
  tokenSelectSide: 'pay',
  setTokenSelectSide: () => {},
});

export const SwapModalProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(SwapModalStep.Swap);
  const [tokenSelectSide, setTokenSelectSide] = useState<'pay' | 'receive'>(
    'pay',
  );
  const [sourceChain, setSourceChain] = useState(ChainType.HYPERCORE);
  const [targetChain, setTargetChain] = useState(ChainType.HYPERCORE);

  const { tokenList } = useAccountTokenList();
  const swapableTokenList = useMemo(() => {
    return tokenList.filter(
      (token) =>
        token.isLighterPerpsUSDC ||
        token.isHyperPerpsUSDC ||
        token.isHyperSpotUSDC,
      // ||
      // token.isSolanaUSDC ||
      // token.isSOL,
    );
  }, [tokenList]);
  const [selectedPayToken, setSelectedPayToken] = useState<AccountToken | null>(
    null,
  );
  const [selectedReceiveToken, setSelectedReceiveToken] =
    useState<AccountToken | null>(null);

  const form = useForm<TradeCalculatorFormFieldValues>({
    resolver: zodResolver(DEFAULT_TRADE_SCHEMA),
    defaultValues: DEFAULT_TRADE_VALUES,
  });
  const useTradeCalculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    return {
      tokenId: `${selectedPayToken?.symbol ?? ''}:${selectedReceiveToken?.symbol ?? ''}`,
      source: 'SwapModal',
      isOpenPosition: true,
      orderType: OrderType.MARKET,
      leverage: 1,
      payMarketPriceInUSD: selectedPayToken?.usdPrice ?? 0,
      payMarketMarketCapInUSD: '1',
      form,
      payBalanceAmountInNative: selectedPayToken?.displayAmount ?? '0',
      receiveBalanceAmountInNative: selectedReceiveToken?.displayAmount ?? '0',
      payDecimals: selectedPayToken?.decimals ?? 0,
      receiveMarketPriceInUSD: selectedReceiveToken?.usdPrice ?? 0,
      receiveMarketMarketCapInUSD: '1',
      receiveDecimals: selectedReceiveToken?.decimals ?? 0,
      customFormatter: {},
    };
  }, [
    form,
    selectedPayToken?.decimals,
    selectedPayToken?.displayAmount,
    selectedPayToken?.usdPrice,
    selectedReceiveToken?.decimals,
    selectedReceiveToken?.displayAmount,
    selectedReceiveToken?.usdPrice,
    selectedPayToken?.symbol,
    selectedReceiveToken?.symbol,
  ]);
  const calculator = useTradeCalculator(useTradeCalculatorParams);
  const calculatorRef = useRef(calculator);

  const handleSwitchPayReceive = useCallback(
    (e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();
      if (!selectedReceiveToken || !selectedPayToken) {
        return;
      }
      const payAmountInNative = form.getValues('core.pay.amountInNative');
      setSelectedPayToken(selectedReceiveToken);
      setSelectedReceiveToken(selectedPayToken);
      setTimeout(() => {
        calculatorRef.current.handleReceiveAmountInNativeChange({
          value: payAmountInNative,
        });
      }, 0);
    },
    [
      form,
      selectedPayToken,
      selectedReceiveToken,
      setSelectedPayToken,
      setSelectedReceiveToken,
    ],
  );
  const handleSetSelectedPayToken = useCallback(
    (token: AccountToken) => {
      if (token.id === selectedReceiveToken?.id) {
        handleSwitchPayReceive();
        return;
      }
      setSelectedPayToken(token);
      const receiveAmountInUSD = form.getValues('core.receive.amountInUSD');
      setTimeout(() => {
        calculatorRef.current.handleReceiveAmountInUSDChange({
          value: receiveAmountInUSD,
        });
      }, 0);
    },
    [form, handleSwitchPayReceive, selectedReceiveToken?.id],
  );
  const handleSetSelectedReceiveToken = useCallback(
    (token: AccountToken) => {
      if (token.id === selectedPayToken?.id) {
        handleSwitchPayReceive();
        return;
      }
      setSelectedReceiveToken(token);
      const payAmountInUSD = form.getValues('core.pay.amountInUSD');
      setTimeout(() => {
        calculatorRef.current.handlePayAmountInUSDChange({
          value: payAmountInUSD,
        });
      }, 0);
    },
    [form, handleSwitchPayReceive, selectedPayToken?.id],
  );

  const handlers = useHandlers({
    calculator,
    selectedPayToken,
    selectedReceiveToken,
  });
  const buttonStatus = useButtonStatus({
    form,
    selectedPayToken,
    // selectedReceiveToken,
    targetChain,
    isLoading,
  });
  const swap = useSwap({
    form,
    selectedPayToken,
    // selectedReceiveToken,
    targetChain,
    disabled: buttonStatus.disabled,
    setIsLoading,
  });

  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);
  useEffect(() => {
    setSelectedPayToken((prev) => {
      if (prev) {
        const token = swapableTokenList.find((token) => token.id === prev.id);
        return token ?? prev;
      } else {
        const defaultToken =
          swapableTokenList.find((token) => token.isHyperPerpsUSDC) ??
          swapableTokenList.find((token) => token.isHyperSpotUSDC) ??
          swapableTokenList.find((token) => token.isLighterPerpsUSDC);
        return defaultToken ?? null;
      }
    });
  }, [swapableTokenList]);
  useEffect(() => {
    setSelectedReceiveToken((prev) => {
      if (prev) {
        const token = swapableTokenList.find((token) => token.id === prev.id);
        return token ?? prev;
      } else {
        const defaultToken = swapableTokenList.find(
          (token) => token.isHyperSpotUSDC,
        );
        return defaultToken ?? null;
      }
    });
  }, [swapableTokenList]);
  useEffect(() => {
    form.setValue(
      'core.pay.priceInUSD',
      (selectedPayToken?.usdPrice ?? 0).toString(),
    );
  }, [selectedPayToken, form]);
  useEffect(() => {
    form.setValue(
      'core.receive.priceInUSD',
      (selectedReceiveToken?.usdPrice ?? 0).toString(),
    );
  }, [selectedReceiveToken, form]);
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
        sourceChain,
        setSourceChain,
        targetChain,
        setTargetChain,
        selectedPayToken,
        setSelectedPayToken: handleSetSelectedPayToken,
        selectedReceiveToken,
        setSelectedReceiveToken: handleSetSelectedReceiveToken,
        handleSwitchPayReceive,
        swapableTokenList,
        calculator,
        form,
        tokenSelectSide,
        setTokenSelectSide,
        isLoading,
        ...swap,
        ...handlers,
        ...buttonStatus,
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
