import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { subAccountTransferSchema, defaultValues } from '../schema';
import { useForm, UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import {
  useTradeCalculator,
  UseTradeCalculatorParams,
} from '@/services/OrderService/hooks/use-trade-calculator';
import { zodResolver } from '@hookform/resolvers/zod';
import { OrderType } from '@/services/OrderService/types';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { isEqual } from 'lodash-es';
import { SubAccountTransferToken, useTokenList } from './useTokenList';
import {
  SubAccountTransferStep,
  SubAccountTransferContextType,
  defaultContextValues,
  SubAccountTransferType,
} from './types';
import { useAccountList } from './useAccountList';
import { useButtonStatus } from './useButtonStatus';
import { getAccountList } from '@/services/lighter';

export const SubAccountTransferContext =
  createContext<SubAccountTransferContextType>(defaultContextValues);

export const SubAccountTransferProvider: FC<{
  children: ReactNode;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  initialAccountAddress?: string;
  initialAccountIndex?: number;
  type: SubAccountTransferType;
}> = ({
  children,
  isOpen,
  setIsOpen,
  initialAccountAddress,
  initialAccountIndex,
  type,
}) => {
  const [selectedAccountAddress, setSelectedAccountAddress] =
    useState<`0x${string}`>((initialAccountAddress ?? '') as `0x${string}`);
  const [selectedAccountIndex, setSelectedAccountIndex] = useState<number>(
    initialAccountIndex ?? 0,
  );
  const { availableTokenList, isLoadingHyperliquidUserData } = useTokenList({
    type,
    selectedAccountAddress,
    selectedAccountIndex,
    isOpen,
  });
  const accountList = useAccountList();
  const lighterAccountList = getAccountList();
  const finalAccountList = useMemo(
    () =>
      accountList.map((subAccount) => {
        const lighterAccount = lighterAccountList.find(
          (account) => account.name === subAccount.address.substring(0, 25),
        );
        return { ...subAccount, accountIndex: lighterAccount?.account_index };
      }),
    [accountList, lighterAccountList],
  );

  const [selectedToken, setSelectedToken] =
    useState<SubAccountTransferToken | null>(null);
  const [currentStep, setCurrentStep] = useState(SubAccountTransferStep.Start);
  const form = useForm<z.infer<typeof subAccountTransferSchema>>({
    resolver: zodResolver(subAccountTransferSchema),
    defaultValues: defaultValues,
  });
  const calculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    return {
      tokenId: selectedToken?.symbol ?? '',
      source: 'SubAccountTransferModal',
      isOpenPosition: true,
      orderType: OrderType.LIMIT,
      form: form as unknown as UseFormReturn<TradeCalculatorFormFieldValues>,
      leverage: 1,
      payDecimals: selectedToken?.decimals ?? 0,
      payBalanceAmountInNative: selectedToken?.amountNative ?? '0',
      payMarketPriceInUSD: selectedToken?.usdPrice ?? '1',
      payMarketMarketCapInUSD: '1',
      receiveDecimals: 1,
      receiveBalanceAmountInNative: '1',
      receiveMarketPriceInUSD: '1',
      receiveMarketMarketCapInUSD: '1',
      customFormatter: {},
    };
  }, [
    form,
    selectedToken?.amountNative,
    selectedToken?.decimals,
    selectedToken?.usdPrice,
    selectedToken?.symbol,
  ]);
  const calculator = useTradeCalculator(calculatorParams);
  const buttonStatus = useButtonStatus({
    form,
    selectedToken,
    type,
  });

  useEffect(() => {
    if (availableTokenList.length > 0) {
      setSelectedToken((prev) => {
        const token =
          availableTokenList.find((token) => token.id === prev?.id) ??
          availableTokenList[0];
        if (isEqual(token, prev)) {
          return prev;
        }
        return token;
      });
    }
  }, [availableTokenList]);
  useEffect(() => {
    if (isOpen && finalAccountList.length > 0 && !selectedAccountAddress) {
      setSelectedAccountAddress(
        (finalAccountList.find((account) => !account.disabled)?.address ??
          '') as `0x${string}`,
      );
    }
  }, [selectedAccountAddress, finalAccountList, isOpen]);
  useEffect(() => {
    if (!isOpen) {
      form.reset(defaultValues);
      setSelectedAccountAddress((initialAccountAddress ?? '') as `0x${string}`);
      setCurrentStep(SubAccountTransferStep.Start);
    }
  }, [isOpen, form, initialAccountAddress]);

  const values = useMemo(() => {
    return {
      isOpen,
      setIsOpen,
      currentStep,
      setCurrentStep,
      selectedAccountAddress,
      setSelectedAccountAddress,
      selectedAccountIndex,
      setSelectedAccountIndex,
      form,
      calculator,
      selectedToken,
      setSelectedToken,
      availableTokenList,
      accountList: finalAccountList,
      type,
      isLoadingHyperliquidUserData,
      buttonStatus,
    };
  }, [
    isOpen,
    setIsOpen,
    currentStep,
    setCurrentStep,
    selectedAccountAddress,
    setSelectedAccountAddress,
    selectedAccountIndex,
    setSelectedAccountIndex,
    form,
    calculator,
    selectedToken,
    setSelectedToken,
    availableTokenList,
    finalAccountList,
    type,
    isLoadingHyperliquidUserData,
    buttonStatus,
  ]);

  return (
    <SubAccountTransferContext.Provider value={values}>
      {children}
    </SubAccountTransferContext.Provider>
  );
};

export const useSubAccountTransferContext = () => {
  return useContext(SubAccountTransferContext);
};
