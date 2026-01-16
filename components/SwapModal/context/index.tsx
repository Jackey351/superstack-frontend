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
import { useHandlers } from './useHandlers';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { OrderType, TokenChain } from '@/services/OrderService/types';
import { TransferableToken, useTokenList } from './useTokenList';
import { useActiveWallet } from '@/context/wallet';
import { swapSchema, defaultValues } from './schema';
import { z } from 'zod';
import { AccountMode } from 'superstack-wallet-sdk';
import { useQuery } from '@tanstack/react-query';
import { fetchHyperliquidWithdrawAllowance } from '@/api/crossMargin';
import { useCrossMargin } from '@/context/crossMargin';
import BigNumber from 'bignumber.js';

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
    selectedFromAccountAddress: string | undefined;
    setSelectedFromAccountAddress: (accountAddress: string) => void;
    selectedFromParentAccountAddress: string | undefined;
    setSelectedFromParentAccountAddress: (accountAddress: string) => void;
    selectedToAccountAddress: string | undefined;
    setSelectedToAccountAddress: (accountAddress: string) => void;
    selectedToParentAccountAddress: string | undefined;
    setSelectedToParentAccountAddress: (accountAddress: string) => void;
    selectedTargetAccountName: string;
    setSelectedTargetAccountName: (accountName: string) => void;
    selectedToken: TransferableToken | null;
    setSelectedToken: (token: TransferableToken) => void;
    sourceChain: TokenChain;
    setSourceChain: (chainType: TokenChain) => void;
    targetChain: TokenChain;
    setTargetChain: (chainType: TokenChain) => void;
    handleSwitchPayReceive: (e: React.MouseEvent) => void;
    transferableTokenList: {
      enabled: TransferableToken[];
      disabled: TransferableToken[];
    };
    calculator: ReturnType<typeof useTradeCalculator>;
    form: UseFormReturn<z.infer<typeof swapSchema>>;
    allowance: {
      data: { allowance: number } | undefined;
      error: Error | null;
      isFetching: boolean;
    };
  } & ReturnType<typeof useSwap> &
    ReturnType<typeof useHandlers> &
    ReturnType<typeof useButtonStatus>
>({
  isOpen: false,
  setIsOpen: () => {},
  currentStep: SwapModalStep.Swap,
  setCurrentStep: () => {},
  selectedFromAccountAddress: undefined,
  setSelectedFromAccountAddress: () => {},
  selectedFromParentAccountAddress: undefined,
  setSelectedFromParentAccountAddress: () => {},
  selectedToAccountAddress: undefined,
  setSelectedToAccountAddress: () => {},
  selectedToParentAccountAddress: undefined,
  setSelectedToParentAccountAddress: () => {},
  selectedTargetAccountName: '',
  setSelectedTargetAccountName: () => {},
  selectedToken: null,
  setSelectedToken: () => {},
  sourceChain: TokenChain.HyperPerps,
  setSourceChain: () => {},
  targetChain: TokenChain.HyperCore,
  setTargetChain: () => {},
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
  handleSwitchPayReceive: () => {},
  handleSwitchPayMethod: () => {},
  allowance: { data: undefined, error: null, isFetching: false },
});

export const SwapModalProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { accountMode } = useCrossMargin();
  const { wallet } = useActiveWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(SwapModalStep.Swap);
  const [sourceChain, setSourceChain] = useState(TokenChain.HyperPerps);
  const [targetChain, setTargetChain] = useState(TokenChain.HyperCore);
  const [selectedFromAccountAddress, setSelectedFromAccountAddress] = useState<
    string | undefined
  >(undefined);
  const [selectedToAccountAddress, setSelectedToAccountAddress] = useState<
    string | undefined
  >(undefined);
  const [
    selectedFromParentAccountAddress,
    setSelectedFromParentAccountAddress,
  ] = useState<string | undefined>(undefined);
  const [selectedToParentAccountAddress, setSelectedToParentAccountAddress] =
    useState<string | undefined>(undefined);
  const [selectedTargetAccountName, setSelectedTargetAccountName] =
    useState<string>('');

  const transferableTokenList = useTokenList({
    fromAccountAddress: selectedFromAccountAddress,
    toAccountAddress: selectedToAccountAddress,
    fromChain: sourceChain,
    toChain: targetChain,
  });
  const [selectedToken, setSelectedToken] = useState<TransferableToken | null>(
    null,
  );
  const {
    data: hyperliquidSpotWithdrawAllowance,
    isFetching: isFetchingHyperliquidSpotWithdrawAllowance,
    error: hyperliquidSpotWithdrawAllowanceError,
  } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-withdraw-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset: selectedToken?.isHyperPerpsUSDC
          ? 'USDC'
          : String(selectedToken?.hyperliquidCoinIndex ?? 0),
        isSpot: selectedToken?.chain === TokenChain.HyperCore,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidWithdrawAllowance(params),
    enabled:
      accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!selectedToken &&
      isOpen,
    refetchInterval: 30000,
  });
  const finalSelectedToken = useMemo(() => {
    if (selectedToken) {
      const amountInNative =
        hyperliquidSpotWithdrawAllowance === undefined
          ? selectedToken.amountInNative
          : BigNumber.min(
              selectedToken.amountInNative,
              BigNumber(hyperliquidSpotWithdrawAllowance?.allowance ?? '0')
                .decimalPlaces(2, BigNumber.ROUND_DOWN)
                .toString(),
            ).toString();
      const amountInUSD = BigNumber(amountInNative)
        .times(selectedToken.priceInUSD)
        .toString();
      return {
        ...selectedToken,
        amountInNative,
        amountInUSD,
        isLoading: isFetchingHyperliquidSpotWithdrawAllowance,
      };
    }
    return selectedToken;
  }, [
    selectedToken,
    isFetchingHyperliquidSpotWithdrawAllowance,
    hyperliquidSpotWithdrawAllowance,
  ]);

  const form = useForm<z.infer<typeof swapSchema>>({
    resolver: zodResolver(swapSchema),
    defaultValues: defaultValues,
  });
  const useTradeCalculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    return {
      tokenId: finalSelectedToken?.id ?? '',
      source: 'SwapModal',
      isOpenPosition: true,
      orderType: OrderType.MARKET,
      leverage: 1,
      payMarketPriceInUSD: finalSelectedToken?.priceInUSD ?? 0,
      payMarketMarketCapInUSD: '1',
      form: form as unknown as UseFormReturn<TradeCalculatorFormFieldValues>,
      payBalanceAmountInNative: finalSelectedToken?.amountInNative ?? '0',
      receiveBalanceAmountInNative: '0',
      payDecimals: finalSelectedToken?.decimals ?? 0,
      receiveMarketPriceInUSD: 0,
      receiveMarketMarketCapInUSD: '1',
      receiveDecimals: 0,
      customFormatter: {},
    };
  }, [form, finalSelectedToken]);
  const calculator = useTradeCalculator(useTradeCalculatorParams);
  const calculatorRef = useRef(calculator);

  const handleSwitchPayReceive = useCallback(
    (e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();
      if (
        !finalSelectedToken ||
        !selectedFromAccountAddress ||
        !selectedToAccountAddress ||
        !sourceChain ||
        !targetChain
      ) {
        return;
      }
      // const payAmountInNative = form.getValues('core.pay.amountInNative');
      setSelectedFromAccountAddress(selectedToAccountAddress);
      setSelectedToAccountAddress(selectedFromAccountAddress);
      setSourceChain(targetChain);
      setTargetChain(sourceChain);
      // setTimeout(() => {
      //   calculatorRef.current.handleReceiveAmountInNativeChange({
      //     value: payAmountInNative,
      //   });
      // }, 0);
    },
    [
      selectedFromAccountAddress,
      selectedToAccountAddress,
      finalSelectedToken,
      sourceChain,
      targetChain,
    ],
  );
  const handleSelectSourceChain = useCallback((chain: TokenChain) => {
    // if (
    //   chain === targetChain &&
    //   selectedFromAccountAddress === selectedToAccountAddress
    // ) {
    //   handleSwitchPayReceive();
    //   return;
    // }
    setSourceChain(chain);
  }, []);
  const handleSelectTargetChain = useCallback((chain: TokenChain) => {
    // if (
    //   chain === sourceChain &&
    //   selectedFromAccountAddress === selectedToAccountAddress
    // ) {
    //   handleSwitchPayReceive();
    //   return;
    // }
    setTargetChain(chain);
  }, []);
  const handleSetSelectedToken = useCallback((token: TransferableToken) => {
    setSelectedToken(token);
  }, []);

  const handlers = useHandlers({
    calculator,
    selectedToken: finalSelectedToken,
    form,
  });
  const buttonStatus = useButtonStatus({
    form,
    selectedToken: finalSelectedToken,
    sourceChain,
    targetChain,
    selectedFromAccountAddress,
    selectedToAccountAddress,
    isLoading,
  });
  const swap = useSwap({
    form,
    selectedToken: finalSelectedToken,
    selectedFromParentAccountAddress,
    selectedToParentAccountAddress,
    disabled: buttonStatus.disabled,
    setIsLoading,
    sourceChain,
    targetChain,
    selectedFromAccountAddress,
    selectedToAccountAddress,
    selectedTargetAccountName,
  });

  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);
  useEffect(() => {
    setSelectedToken((prev) => {
      let newToken = prev;
      if (prev) {
        newToken =
          transferableTokenList.enabled.find((token) => token.id === prev.id) ??
          prev;
      } else {
        const defaultToken =
          transferableTokenList.enabled.find(
            (token) => token.isHyperPerpsUSDC,
          ) ??
          transferableTokenList.enabled.find(
            (token) => token.isHyperSpotUSDC,
          ) ??
          transferableTokenList.enabled.find(
            (token) => token.isLighterPerpsUSDC,
          );
        newToken = defaultToken ?? null;
      }
      return newToken;
    });
  }, [transferableTokenList]);
  useEffect(() => {
    if (!selectedFromAccountAddress && wallet?.ethereumAddress) {
      setSelectedFromAccountAddress(wallet.ethereumAddress);
    }
  }, [wallet?.ethereumAddress, selectedFromAccountAddress]);
  useEffect(() => {
    if (!selectedToAccountAddress && wallet?.ethereumAddress) {
      setSelectedToAccountAddress(wallet.ethereumAddress);
    }
  }, [wallet?.ethereumAddress, selectedToAccountAddress]);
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
      finalSelectedToken &&
      transferableTokenList.disabled.find(
        (token) => token.id === finalSelectedToken.id,
      )
    ) {
      setSelectedToken(transferableTokenList.enabled[0] ?? null);
    }
  }, [
    finalSelectedToken,
    transferableTokenList.disabled,
    transferableTokenList.enabled,
  ]);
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
        setSourceChain: handleSelectSourceChain,
        targetChain,
        setTargetChain: handleSelectTargetChain,
        selectedToken: finalSelectedToken,
        setSelectedToken: handleSetSelectedToken,
        handleSwitchPayReceive,
        transferableTokenList,
        calculator,
        form,
        isLoading,
        selectedFromAccountAddress,
        setSelectedFromAccountAddress,
        selectedToAccountAddress,
        setSelectedToAccountAddress,
        selectedFromParentAccountAddress,
        setSelectedFromParentAccountAddress,
        selectedToParentAccountAddress,
        setSelectedToParentAccountAddress,
        selectedTargetAccountName,
        setSelectedTargetAccountName,
        ...swap,
        ...handlers,
        ...buttonStatus,
        allowance: {
          data: hyperliquidSpotWithdrawAllowance,
          error: hyperliquidSpotWithdrawAllowanceError,
          isFetching: isFetchingHyperliquidSpotWithdrawAllowance,
        },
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
