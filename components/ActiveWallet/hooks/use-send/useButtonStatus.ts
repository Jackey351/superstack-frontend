import { useEffect, useMemo, useState } from 'react';
import BigNumber from 'bignumber.js';
import { isEmptyNumber } from '@/lib/isValidNumber';
import { isValidNumber } from '@/lib/isValidNumber';
import { useTranslations } from 'next-intl';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { UseFormReturn } from 'react-hook-form';
import { fetchBridgeInfo } from '@/api/bridge';
import { useQuery } from '@tanstack/react-query';
import {
  NetworkType,
  useSelectNetworkType,
} from '@/components/WithdrawToModal/store';
import {
  ChainType,
  DepositStatus,
  FromChainOptions,
  TokenInfoList,
  useDepositStatus,
  useIsBridgeBalanceInsufficientAtom,
  useSelectedChain,
} from '@/components/DepositModal/store';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQueryEvmTokenBalance } from '@/components/DepositModal/use-deposit/useQueryEvmTokenBalance';
import { useGetSolUsdcBalance } from '@/components/DepositModal/use-deposit/getSolUsdcBalance';
import { AccountToken } from '../../context/tokenPresets';
import { fetchHyperliquidWithdrawAllowance } from '@/api/crossMargin';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { useActiveWallet } from '@/context/wallet';

export function useButtonStatus({
  type,
  selectedToken,
  form,
  defaultButtonText,
  loadingText,
  loading,
  payBalanceAmount,
}: {
  type: 'deposit' | 'withdraw';
  selectedToken?: AccountToken | null;
  form: UseFormReturn<TradeCalculatorFormFieldValues>;
  defaultButtonText: string;
  loadingText: string;
  loading: boolean;
  payBalanceAmount: string;
}) {
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const finalPayAmountInNative = BigNumber(payAmountInNative);
  const t = useTranslations();
  const [masterAddressHypercoreBalance, setMasterAddressHypercoreBalance] =
    useState<number>();
  const [, setIsBridgeBalanceInsufficient] =
    useIsBridgeBalanceInsufficientAtom();
  const [selectedChain] = useSelectedChain(); // deposit
  const [networkType] = useSelectNetworkType(); // withdraw
  const [depositStatus] = useDepositStatus();
  const { accountMode } = useCrossMargin();
  const { wallet } = useActiveWallet();

  const { data: bridgeInfo } = useQuery({
    queryKey: ['bridge-info'],
    queryFn: () => fetchBridgeInfo(),
    enabled: type === 'deposit' || type === 'withdraw',
  });

  const { data: hyperliquidWithdrawAllowance } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-withdraw-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset:
          selectedToken?.universeName?.replace('@', '') ??
          (selectedToken?.symbol === 'USDC' ? '0' : ''),
        is_spot:
          selectedToken?.symbol === 'USDC'
            ? selectedToken.id === 'hyper-perps-usdc'
              ? false
              : true
            : true,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidWithdrawAllowance(params),
    enabled:
      accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!(
        selectedToken?.universeName?.replace('@', '') ??
        (selectedToken?.symbol === 'USDC' ? '0' : '')
      ),
  });

  const isWithdrawToSolana =
    type === 'withdraw' &&
    networkType === NetworkType.SOLANA &&
    selectedToken?.chain !== ChainType.SOLANA;

  const isWithdrawToEVM =
    (type === 'withdraw' &&
      (networkType === NetworkType.ETHEREUM ||
        networkType === NetworkType.ARBITRUM)) ||
    networkType === NetworkType.BASE;

  const isWithdrawToHypercore =
    type === 'withdraw' &&
    networkType === NetworkType.HYPERLIQUID &&
    selectedToken?.chain !== ChainType.HYPERCORE;

  const isDepositFromHyperEVM =
    type === 'deposit' && selectedChain === ChainType.HYPEREVM;

  const { solUsdcBalance } = useGetSolUsdcBalance(
    bridgeInfo?.master_address_solana ?? '',
    {
      enabled: isWithdrawToSolana && !!bridgeInfo?.master_address_solana,
    },
  );

  const chainType =
    networkType === NetworkType.ETHEREUM
      ? ChainType.ETHEREUM
      : networkType === NetworkType.ARBITRUM
        ? ChainType.ARBITRUM
        : ChainType.BASE;

  const tokenList = useMemo(() => {
    const selectedChainDetail = FromChainOptions.find(
      (option) => option.id === chainType,
    );
    return selectedChainDetail?.tokenList
      .map((token) => {
        const tokenDetail = TokenInfoList.find(
          (option) => option.symbol === token?.symbol,
        );
        return {
          chain: selectedChainDetail?.id,
          address: 'address' in token ? token.address : '',
          ...token,
          ...tokenDetail,
        };
      })
      .filter((token) => token.address && token.symbol === 'USDC');
  }, [chainType]);

  const { data: evmTokenBalanceList } = useQueryEvmTokenBalance(
    bridgeInfo?.master_address_evm ?? '',
    chainType,
    tokenList,
    {
      enabled: isWithdrawToEVM && !!bridgeInfo?.master_address_evm,
    },
  );

  const masterAddressEVMBalance = isWithdrawToEVM
    ? evmTokenBalanceList[0]?.amount
    : undefined;
  const masterAddressSolanaBalance = isWithdrawToSolana
    ? solUsdcBalance?.amount
    : undefined;

  useEffect(() => {
    const checkBridgeHypercoreBalance = async () => {
      try {
        if (
          (type === 'deposit' || isWithdrawToHypercore) &&
          bridgeInfo?.master_address_evm
        ) {
          const clearinghouseState =
            await hyperliquidService.infoClient.clearinghouseState({
              user: bridgeInfo.master_address_evm as `0x${string}`,
            });
          setMasterAddressHypercoreBalance(
            Number(clearinghouseState.withdrawable),
          );
        } else {
          setMasterAddressHypercoreBalance(undefined);
        }
      } catch (error) {
        console.log({ error });
        setMasterAddressHypercoreBalance(undefined);
      }
    };

    checkBridgeHypercoreBalance();
  }, [bridgeInfo?.master_address_evm, isWithdrawToHypercore, type]);

  useEffect(() => {
    if (
      (type === 'deposit' &&
        masterAddressHypercoreBalance &&
        !isDepositFromHyperEVM) ||
      (type === 'withdraw' &&
        (isWithdrawToHypercore || isWithdrawToSolana || isWithdrawToEVM))
    ) {
      if (payAmountInNative) {
        const finalPayAmountInNative = BigNumber(payAmountInNative);
        const isBridgeBalanceInsufficient =
          (type === 'deposit' &&
            masterAddressHypercoreBalance &&
            finalPayAmountInNative.isGreaterThan(
              new BigNumber(masterAddressHypercoreBalance),
            )) ||
          (type === 'withdraw' &&
            (isWithdrawToHypercore || isWithdrawToSolana || isWithdrawToEVM) &&
            finalPayAmountInNative.isGreaterThan(
              new BigNumber(
                (isWithdrawToHypercore
                  ? masterAddressHypercoreBalance
                  : isWithdrawToSolana
                    ? masterAddressSolanaBalance
                    : masterAddressEVMBalance) || 0,
              ),
            ));
        setIsBridgeBalanceInsufficient(isBridgeBalanceInsufficient);
      } else {
        setIsBridgeBalanceInsufficient(false);
      }
    } else {
      setIsBridgeBalanceInsufficient(null);
    }
  }, [
    payAmountInNative,
    isDepositFromHyperEVM,
    isWithdrawToEVM,
    isWithdrawToHypercore,
    isWithdrawToSolana,
    masterAddressEVMBalance,
    masterAddressHypercoreBalance,
    masterAddressSolanaBalance,
    setIsBridgeBalanceInsufficient,
    type,
  ]);

  const status = useMemo(() => {
    let disabled = false;
    let buttonText = defaultButtonText;
    let payErrorMessage = '';
    let receiveErrorMessage = '';

    if (loading || depositStatus.status === DepositStatus.BRIDGING) {
      disabled = true;
      buttonText = loadingText || defaultButtonText;
      payErrorMessage = '';
      receiveErrorMessage = '';
    } else if (isEmptyNumber(payAmountInNative)) {
      disabled = true;
      payErrorMessage = '';
      buttonText = defaultButtonText;
    } else if (isEmptyNumber(receiveAmountInNative)) {
      disabled = true;
      receiveErrorMessage = '';
      buttonText = defaultButtonText;
    } else if (!isValidNumber(payAmountInNative)) {
      disabled = true;
      payErrorMessage = t('Invalid Amount');
      buttonText = defaultButtonText;
    } else if (!isValidNumber(receiveAmountInNative)) {
      disabled = true;
      receiveErrorMessage = t('Invalid Amount');
      buttonText = defaultButtonText;
    } else if (
      finalPayAmountInNative.isGreaterThan(new BigNumber(payBalanceAmount))
    ) {
      disabled = true;
      payErrorMessage = t('Insufficient balance');
      buttonText = t('Insufficient balance');
    } else if (
      (networkType !== NetworkType.HYPEREVM &&
        networkType !== NetworkType.HYPERLIQUID &&
        !isDepositFromHyperEVM &&
        finalPayAmountInNative.isLessThanOrEqualTo(
          isWithdrawToSolana || isWithdrawToEVM ? 2.5 : 7,
        )) ||
      finalPayAmountInNative.isZero()
    ) {
      disabled = true;
      payErrorMessage = t('Amount Too Small');
      buttonText = t('Amount Too Small');
    } else if (finalPayAmountInNative.isGreaterThan(5500000)) {
      disabled = true;
      payErrorMessage = t('Amount Too Large');
      buttonText = t('Amount Too Large');
    } else if (
      hyperliquidWithdrawAllowance?.allowance &&
      finalPayAmountInNative.isGreaterThan(
        hyperliquidWithdrawAllowance?.allowance,
      )
    ) {
      disabled = true;
      payErrorMessage = t('Exceed Maximum Limit');
      buttonText = t('Exceed Maximum Limit');
    }
    // else if (isBridgeBalanceInsufficient) {
    //   disabled = true;
    //   payErrorMessage = t('Currently Unavailable');
    //   buttonText = t('Currently Unavailable');
    // }

    return {
      disabled,
      buttonText,
      payErrorMessage,
      receiveErrorMessage,
      errorMessage: payErrorMessage || receiveErrorMessage,
    };
  }, [
    defaultButtonText,
    loading,
    depositStatus.status,
    payAmountInNative,
    receiveAmountInNative,
    finalPayAmountInNative,
    payBalanceAmount,
    networkType,
    isDepositFromHyperEVM,
    isWithdrawToSolana,
    isWithdrawToEVM,
    hyperliquidWithdrawAllowance?.allowance,
    loadingText,
    t,
  ]);
  // status.disabled = false;
  return status;
}
