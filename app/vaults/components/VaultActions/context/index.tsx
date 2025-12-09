import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { vaultActionsSchema, defaultValues } from '../schema';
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
import { VaultActionsToken, useTokenList } from './useTokenList';
import {
  VaultActionsType,
  VaultActionsStep,
  VaultActionsContextType,
  defaultContextValues,
} from './types';
import { useStepIsValid } from './useStepIsValid';
import { useVault } from '@/hooks/use-vault';
import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';

export const VaultActionsContext =
  createContext<VaultActionsContextType>(defaultContextValues);

export const VaultActionsProvider: FC<{
  children: ReactNode;
  isOpen: boolean;
  type: VaultActionsType;
  setIsOpen: (isOpen: boolean) => void;
  initialVaultAddress?: string;
  initialValidatorAddress?: string;
}> = ({
  children,
  isOpen,
  type,
  setIsOpen,
  initialVaultAddress,
  initialValidatorAddress,
}) => {
  const [selectedVaultAddress, setSelectedVaultAddress] = useState<string>(
    initialVaultAddress ?? '',
  );
  const [selectedValidatorAddress, setSelectedValidatorAddress] =
    useState<string>(initialValidatorAddress ?? '');
  const { availableTokenList, hyperbeatWithdrawDestinationTokenList } =
    useTokenList({
      isOpen,
      type,
      selectedVaultAddress,
      selectedValidatorAddress,
    });
  const {
    vault: { userVaultList },
    stake: { validatorsList },
  } = useVault();
  const [selectedToken, setSelectedToken] = useState<VaultActionsToken | null>(
    null,
  );
  const [selectedDestinationToken, setSelectedDestinationToken] =
    useState<VaultActionsToken | null>(null);
  const [hyperbeatWithdrawType, setHyperbeatWithdrawType] = useState<
    'instant' | 'classic'
  >('instant');
  const [currentStep, setCurrentStep] = useState(VaultActionsStep.Start);
  const form = useForm<z.infer<typeof vaultActionsSchema>>({
    resolver: zodResolver(vaultActionsSchema),
    defaultValues: defaultValues,
  });
  const calculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    return {
      tokenId: selectedToken?.symbol ?? '',
      source: 'VaultActions',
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

  const stepIsValid = useStepIsValid({
    form,
    type,
    currentStep,
    selectedVaultAddress,
    selectedValidatorAddress,
    selectedToken,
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
    if (hyperbeatWithdrawDestinationTokenList.length > 0) {
      setSelectedDestinationToken((prev) => {
        const token =
          hyperbeatWithdrawDestinationTokenList.find(
            (token) => token.id === prev?.id,
          ) ?? hyperbeatWithdrawDestinationTokenList[0];
        if (isEqual(token, prev)) {
          return prev;
        }
        return token;
      });
    }
  }, [hyperbeatWithdrawDestinationTokenList]);
  useEffect(() => {
    if (userVaultList.length > 0 && !selectedVaultAddress) {
      const defaultVault = userVaultList.toSorted(
        (a, b) => Number(b.summary.tvl) - Number(a.summary.tvl),
      )[0];
      setSelectedVaultAddress(defaultVault.summary.vaultAddress);
    }
  }, [selectedVaultAddress, userVaultList]);
  useEffect(() => {
    if (isOpen && validatorsList.data.length > 0 && !selectedValidatorAddress) {
      if (type === VaultActionsType.Stake) {
        setSelectedValidatorAddress(
          validatorsList.data.toSorted((a, b) => b.stake - a.stake)[0]
            .validator,
        );
      } else if (type === VaultActionsType.Unstake) {
        const validator = validatorsList.data.filter(
          (validator) => Number(validator.userStake) > 0,
        )[0];
        if (validator) {
          setSelectedValidatorAddress(validator.validator);
        }
      }
    }
  }, [selectedValidatorAddress, type, validatorsList, isOpen]);
  useEffect(() => {
    if (!isOpen) {
      form.reset(defaultValues);
      setCurrentStep(VaultActionsStep.Start);
      setSelectedVaultAddress(initialVaultAddress ?? '');
      setSelectedValidatorAddress(initialValidatorAddress ?? '');
    }
  }, [isOpen, form, initialVaultAddress, initialValidatorAddress]);
  useEffect(() => {
    const contractInfo = hyperbeatVaultsContractMap.get(
      selectedVaultAddress?.toLowerCase() ?? '',
    );
    if (
      contractInfo &&
      !contractInfo.withdrawMethods.includes(hyperbeatWithdrawType)
    ) {
      setHyperbeatWithdrawType(
        contractInfo.withdrawMethods[0] as 'instant' | 'classic',
      );
    }
  }, [selectedVaultAddress, hyperbeatWithdrawType]);

  const values = useMemo(() => {
    return {
      type,
      isOpen,
      setIsOpen,
      currentStep,
      setCurrentStep,
      selectedVaultAddress,
      setSelectedVaultAddress,
      selectedValidatorAddress,
      setSelectedValidatorAddress,
      form,
      calculator,
      selectedToken,
      setSelectedToken,
      selectedDestinationToken,
      setSelectedDestinationToken,
      availableTokenList,
      hyperbeatWithdrawDestinationTokenList,
      stepIsValid,
      hyperbeatWithdrawType,
      setHyperbeatWithdrawType,
    };
  }, [
    type,
    isOpen,
    setIsOpen,
    currentStep,
    setCurrentStep,
    selectedVaultAddress,
    setSelectedVaultAddress,
    selectedValidatorAddress,
    setSelectedValidatorAddress,
    form,
    calculator,
    selectedToken,
    setSelectedToken,
    selectedDestinationToken,
    setSelectedDestinationToken,
    availableTokenList,
    hyperbeatWithdrawDestinationTokenList,
    stepIsValid,
    hyperbeatWithdrawType,
    setHyperbeatWithdrawType,
  ]);

  return (
    <VaultActionsContext.Provider value={values}>
      {children}
    </VaultActionsContext.Provider>
  );
};

export const useVaultActionsContext = () => {
  return useContext(VaultActionsContext);
};
