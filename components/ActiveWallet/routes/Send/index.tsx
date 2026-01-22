// import { Info } from 'lucide-react';
import ErrorIcon from '@/public/error.svg';
import { fetchCoinbaseToken } from '@/api/buyToken';
import Link from 'next/link';
import SolToHyperliquidExchangeMessage from '@/components/SolToHyperliquidExchangeMessage';
import { Button } from '@/components/ui/button';
import {
  BankWithdrawStatus,
  Coinbase_Offramp_PartnerUserId_Key,
  FiatWithdrawMethod,
  NetworkType,
  useBankWithdrawStatus,
  useConnectedWalletAddress,
  useFiatWithdrawMethod,
  useInputWalletAddress,
  useSelectedExternalAccountIdAtom,
  useSelectedWalletType,
  useSelectNetworkType,
  useShouldExcuteHandleSendAtom,
  useTimeout,
  useWalletAddressType,
  useWithdrawStep,
  useWithdrawToType,
  WalletAddressType,
  WalletType,
  WithdrawStep,
  WithdrawToType,
} from '@/components/WithdrawToModal/store';
import { SOLANA_MINT } from '@/constants';
import IconOpenLink from '@/public/icon-open-link.svg';
import { useEffect, useMemo, useState } from 'react';
import { useActiveWallet } from '@/context/wallet';
import TxResult from '../../components/TxResult';
import { useSend } from '../../hooks/use-send';
import AmountInput from './AmountInput';
import TokenSelect from './TokenSelect';
// import { useTranslations } from 'next-intl';
import {
  getExternalAccount,
  getExternalAccounts,
  getTransferDetail,
  withdraw,
} from '@/api/bridge.xyz';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn, desensitize2 } from '@/lib/utils';
import IconBank from '@/public/bank.svg';
import SuccessIcon from '@/public/wallet/check_circle.svg';
import { WithdrawRequest } from '@/types/bridge.xyz';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import BigNumber from 'bignumber.js';
import { Loader2, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { HyperunitTip } from './HyperunitTip';
import { WalletAddressInput } from './WalletAddressInput';
import { useCWI } from '@/hooks/use-cwi';
// import { fetchBridgeInfo } from '@/api/bridge';
// import { useIsBridgeBalanceInsufficientAtom } from '@/components/DepositModal/store';

// import { useEstimateBridgeTime } from '@/components/DepositModal/store';
let resetBankWithdrawStatusTimeout2: NodeJS.Timeout | undefined;
const Send = ({
  WithdrawSteps,
  isOpen,
}: {
  WithdrawSteps?: WithdrawStep[];
  isOpen?: boolean;
}) => {
  const [withdrawToType] = useWithdrawToType();
  const [selectedExternalAccountId, setSelectedExternalAccountId] =
    useSelectedExternalAccountIdAtom();
  const { step, setStep } = useWithdrawStep();
  const [timeout, setTimeoutAtom] = useTimeout();
  const [networkType] = useSelectNetworkType();
  const [shouldExcuteHandleSend, setShouldExcuteHandleSend] =
    useShouldExcuteHandleSendAtom();
  // const [isBridgeBalanceInsufficient] = useIsBridgeBalanceInsufficientAtom();

  const {
    address,
    withdrawValue,
    error,
    setError,
    isLoading,
    txResult,
    handleSend,
    setAddress,
    handleClickMax,
    handleChangeAmount,
    showResult,
    handleFinish,
    selectedToken,
    currentEditing,
    handleSwitchEditing,
    sendButtonDisabled,
    buttonText,
    form,
    isUnitSupportedToken,
    sendButtonDisabledStatus,
    resetBankWithdrawStatusTimeoutRef,
    hyperliquidWithdrawAllowance,
  } = useSend(withdrawToType);

  const t = useTranslations();

  const { publicKey } = useSolanaWallet();

  const connectedWalletAddress = publicKey?.toString() ?? '';

  const amount = form.watch('core.pay.amountInNative');
  const usdcAmount = form.watch('core.receive.amountInUSD');
  const { wallet } = useActiveWallet();
  const forwardSolanaAddress = wallet?.forwardSolanaAddress;
  const [walletType] = useSelectedWalletType();
  const [walletAddressType] = useWalletAddressType();
  const [connectedWalletAddressAtom] = useConnectedWalletAddress();
  const [inputWalletAddress] = useInputWalletAddress();
  const [fiatWithdrawMethod] = useFiatWithdrawMethod();
  const [message] = useState<string>();
  const [title] = useState<string>();
  const [withdrawId, setWithdrawId] = useState<string>();
  const [currentPaymentRail, setCurrentPaymentRail] = useState<string>('ACH');
  const [externalAccountId, setExternalAccountId] = useState<string>();
  const [bankWithdrawStatus, setBankWithdrawStatus] = useBankWithdrawStatus();
  const {
    customerId,
    withdrawId: withdrawIdAtom,
    setWithdrawId: setWithdrawIdAtom,
    updateCWI,
  } = useCWI();
  // const payAmountInNative = form.watch('core.pay.amountInNative');

  const isRealError = !!(
    error || bankWithdrawStatus.status === BankWithdrawStatus.ERROR
  );

  // const estimateBridgeTime = useEstimateBridgeTime();
  const BridgeContract = '7hmzrZUMLCHzRsYdRwVg2BgLiJ5zZxSKE7oUtSS7NLgM'; // TODO : get from env

  const isCoinbaseFlow =
    withdrawToType === WithdrawToType.COINBASE ||
    fiatWithdrawMethod === FiatWithdrawMethod.COINBASE;

  const isCoinbaseDisabled =
    sendButtonDisabledStatus ||
    !amount ||
    BigNumber(amount).isLessThanOrEqualTo(0);

  const { data: externalAccounts } = useQuery({
    queryKey: ['bridge-externalAccounts', customerId!],
    queryFn: ({ queryKey: [, params] }) => getExternalAccounts(params),
    enabled: !!customerId,
  });

  const selectedExternalAccount = useMemo(
    () =>
      externalAccounts?.find(
        (option) => option.id === selectedExternalAccountId,
      ),
    [externalAccounts, selectedExternalAccountId],
  );

  const { data: withdrawDetail, isLoading: isGetWithdrawDetailLoading } =
    useQuery({
      queryKey: ['bridge-transferDetail', withdrawIdAtom!],
      queryFn: ({ queryKey: [, id] }) => getTransferDetail(id),
      enabled:
        !!withdrawIdAtom &&
        step === WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT),
      staleTime: 0,
      gcTime: 0,
      refetchInterval: (latestData) =>
        latestData.state.data?.state === 'awaiting_funds' ||
        latestData.state.data?.state === 'in_review' ||
        latestData.state.data?.state === 'funds_received' ||
        latestData.state.data?.state === 'payment_submitted'
          ? 5000
          : false,
    });

  const { data: externalAccount } = useQuery({
    queryKey: [
      'bridge-externalAccount',
      customerId!,
      withdrawDetail?.destination.external_account_id ||
        externalAccountId ||
        '',
    ],
    queryFn: ({ queryKey: [, customerId, externalAccountId] }) =>
      getExternalAccount(customerId, externalAccountId),
    enabled: !!(
      customerId &&
      (withdrawDetail?.destination.external_account_id || externalAccountId)
    ),
  });

  const isWithdrawStatePending =
    withdrawDetail?.state === 'awaiting_funds' ||
    withdrawDetail?.state === 'in_review' ||
    withdrawDetail?.state === 'funds_received' ||
    withdrawDetail?.state === 'payment_submitted';

  const { mutateAsync: handleWithdraw, isPending: isWithdrawPending } =
    useMutation({
      mutationFn: async (params: WithdrawRequest) => {
        return withdraw(params);
      },
    });

  /**
   * 1. generate offramp url and open in new window; userId + timestamp as partnerUserId;
   * 2. poll coinbase tx status with partnerUserId;
   * 3. if tx is success, query tx detail,  hypercore -> bridge contract -> coinbase solana address; stop poll;
   *
   * @returns
   */
  const handleFiatWithdraw = async () => {
    if (
      withdrawToType === WithdrawToType.COINBASE ||
      fiatWithdrawMethod === FiatWithdrawMethod.COINBASE
    ) {
      if (!forwardSolanaAddress) return;
      const token = await fetchCoinbaseToken(BridgeContract, 'USDC');
      const partnerUserId = wallet?.userId + '_' + Date.now();
      const redirectUrl = window.location.href;
      const offrampUrl = `https://pay.coinbase.com/v3/sell/input?sessionToken=${token}&partnerUserId=${partnerUserId}&presetCryptoAmount=${amount}&redirectUrl=${redirectUrl}`;
      const width = 600;
      const height = 800;
      const left = Math.round((window.screen.width - width) / 2);
      const top = Math.round((window.screen.height - height) / 2);
      localStorage.setItem(Coinbase_Offramp_PartnerUserId_Key, partnerUserId);
      window.open(
        offrampUrl,
        '_blank',
        [
          `width=${width}`,
          `height=${height}`,
          `left=${left}`,
          `top=${top}`,
        ].join(','),
      );
    } else {
      if (!selectedExternalAccount || !wallet?.solanaAddress) return;
      // if (
      //   !selectedExternalAccount ||
      //   !wallet?.solanaAddress ||
      //   !wallet.ethereumAddress ||
      //   !wallet.id ||
      //   !selectedExternalAccountId
      // ) {
      //   return;
      // }
      // const value = form.getValues();
      // const deadline = Math.floor(Date.now() / 1000) + 60;
      // const sourceNetwork = 'hypercore';
      // const targetNetwork = 'ach_usd';
      // const normalizeAddress = (address: string) =>
      //   address.startsWith('0x') ? address.toLowerCase() : address;
      // const userEvmAddress = normalizeAddress(wallet.ethereumAddress);
      // const targetAddressNormalized = normalizeAddress(
      //   selectedExternalAccountId,
      // );

      // const signature = await signMessageV2({
      //   user_id: wallet.id,
      //   address: userEvmAddress,
      //   network: Network.Ethereum,
      //   tx: {
      //     EthereumEip712: getBridgeSignTypedData({
      //       sourceAddress: userEvmAddress,
      //       sourceNetwork,
      //       uiAmount: value.core.pay.amountInNative,
      //       targetNetwork,
      //       targetAddress: targetAddressNormalized,
      //       deadline,
      //     }),
      //   },
      // });

      setWithdrawIdAtom(undefined);
      setWithdrawId(undefined);
      updateCWI({ withdraw_id: '' });
      setError('');
      if (resetBankWithdrawStatusTimeoutRef.current !== undefined) {
        clearTimeout(resetBankWithdrawStatusTimeoutRef.current);
        resetBankWithdrawStatusTimeoutRef.current = undefined;
      }
      if (resetBankWithdrawStatusTimeout2 !== undefined) {
        clearTimeout(resetBankWithdrawStatusTimeout2);
        resetBankWithdrawStatusTimeout2 = undefined;
      }
      if (timeout !== undefined) {
        clearTimeout(timeout);
        setTimeoutAtom(undefined);
      }

      const message = `
            ${t('Withdrawing to')} ${
              selectedExternalAccount?.account_type === 'clabe'
                ? desensitize2(selectedExternalAccount?.clabe?.last_4)
                : selectedExternalAccount?.account_type === 'iban'
                  ? desensitize2(selectedExternalAccount?.iban?.last_4)
                  : desensitize2(selectedExternalAccount?.account?.last_4)
            }`;
      setBankWithdrawStatus({
        status: BankWithdrawStatus.WITHDRAWING,
        message,
        // status: BankWithdrawStatus.BRIDGING,
        // // fromChainName: 'HyperCore',
        // toChainName: 'Solana',
        // currentStep: 1,
        // totalSteps: 1,
        // message: `${amount} ${selectedToken?.displaySymbol || selectedToken?.symbol} ${t('sent to')} ${toAddress.slice(0, 4)}...${toAddress.slice(-4)}`,
      });
      // setTitle(undefined);
      // setMessage(undefined);
      // const bridgeInfo = await fetchBridgeInfo();
      let toAddress;
      try {
        const res = await handleWithdraw({
          on_behalf_of: customerId!,
          source: {
            payment_rail: 'arbitrum',
            // payment_rail: 'solana',
            currency: 'usdc',
            from_address: wallet.forward1EthereumAddress ?? '',
            // from_address: bridgeInfo.master_address_solana,
          },
          destination: {
            payment_rail:
              selectedExternalAccount.currency === 'usd'
                ? currentPaymentRail.toLowerCase()
                : selectedExternalAccount.currency === 'eur'
                  ? 'sepa'
                  : selectedExternalAccount.currency === 'mxn'
                    ? 'spei'
                    : '',
            currency: selectedExternalAccount.currency,
            external_account_id: selectedExternalAccountId!,
          },
          features: {
            flexible_amount: true,
          },
          // user_id: wallet.id,
          // user_network: sourceNetwork,
          // user_address: userEvmAddress,
          // target_network: targetNetwork,
          // target_address: targetAddressNormalized,
          // amount_in: value.core.pay.amountInNative,
          // deadline,
          // sig: signature,
          // developer_fee_percent: '0.04',
        });

        toAddress = res.source_deposit_instructions.to_address;
        setAddress(toAddress);
        // setMessage(
        //   `${amount} ${selectedToken?.displaySymbol || selectedToken?.symbol} sent to ${toAddress.slice(0, 4)}...${toAddress.slice(-4)}`,
        // );
        setWithdrawId(res.id);
        setExternalAccountId(res.destination.external_account_id);
      } catch (error: unknown) {
        let errorMessage: string;
        if (typeof error === 'object' && error !== null && 'message' in error) {
          errorMessage = error.message as string;
        } else {
          errorMessage = String(error);
        }
        setBankWithdrawStatus({
          status: BankWithdrawStatus.ERROR,
          message: errorMessage?.includes(
            'The external account has a routing number that does not support',
          )
            ? t('Invalid routing or account number')
            : errorMessage,
        });
        resetBankWithdrawStatusTimeout2 = setTimeout(() => {
          setBankWithdrawStatus({
            status: BankWithdrawStatus.IDLE,
          });
        }, 5000);
        return;
      }
      handleSend(toAddress);
    }
  };

  const handleAddBankAccount = () => {
    setStep((s) => s - 1);
  };

  const handleGoBack = () => {
    handleFinish();
    if (step === WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT)) {
      setWithdrawIdAtom(undefined);
      setWithdrawId(undefined);
      updateCWI({ withdraw_id: '' });
      // setShowResult(false);
    }
  };

  useEffect(() => {
    if (
      shouldExcuteHandleSend &&
      withdrawToType === WithdrawToType.FIAT &&
      fiatWithdrawMethod !== FiatWithdrawMethod.COINBASE &&
      address &&
      withdrawId &&
      isOpen &&
      step === WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT)
    ) {
      console.log('handleSendByShouldExcuteHandleSend');
      handleSend(address).finally(() => {
        setShouldExcuteHandleSend(false);
      });
    }
  }, [
    address,
    fiatWithdrawMethod,
    handleSend,
    withdrawToType,
    withdrawId,
    shouldExcuteHandleSend,
    setShouldExcuteHandleSend,
    isOpen,
    step,
    WithdrawSteps,
  ]);

  useEffect(() => {
    if (
      externalAccounts &&
      externalAccounts?.length > 0 &&
      !selectedExternalAccountId
    ) {
      setSelectedExternalAccountId(externalAccounts[0].id);
    }
  }, [
    externalAccounts,
    selectedExternalAccountId,
    setSelectedExternalAccountId,
  ]);

  useEffect(() => {
    if (withdrawToType === WithdrawToType.CRYPTO) {
      if (
        walletAddressType === WalletAddressType.WALLET &&
        (connectedWalletAddressAtom || connectedWalletAddress)
      ) {
        setAddress(connectedWalletAddressAtom || connectedWalletAddress);
      } else if (
        walletAddressType === WalletAddressType.INPUT &&
        inputWalletAddress
      ) {
        setAddress(inputWalletAddress);
      }
    }
  }, [
    walletAddressType,
    connectedWalletAddress,
    connectedWalletAddressAtom,
    inputWalletAddress,
    withdrawToType,
    setAddress,
  ]);

  // useEffect(() => {
  //   if (bankWithdrawStatus.status === BankWithdrawStatus.COMPLETED) {
  //     const timeout = setTimeout(() => {
  //       setBankWithdrawStatus({
  //         status: BankWithdrawStatus.IDLE,
  //       });
  //     }, 5000);
  //     setTimeoutAtom(timeout);
  //     setWithdrawIdAtom(undefined);
  //     setWithdrawId(undefined);
  //     updateCWI({ withdraw_id: '' });
  //   }
  // }, [
  //   setWithdrawIdAtom,
  //   setWithdrawId,
  //   setBankWithdrawStatus,
  //   setTimeoutAtom,
  //   updateCWI,
  //   bankWithdrawStatus.status,
  // ]);
  // useEffect(() => {
  //   if (withdrawDetail?.state === 'payment_processed' && !txResult) {
  //     const timeout = setTimeout(() => {
  //       setBankWithdrawStatus({
  //         status: BankWithdrawStatus.IDLE,
  //       });
  //     }, 5000);
  //     setTimeoutAtom(timeout);
  //     setWithdrawIdAtom(undefined);
  //     setWithdrawId(undefined);
  //     updateCWI({ withdraw_id: '' });
  //   }
  // }, [
  //   setWithdrawIdAtom,
  //   setWithdrawId,
  //   withdrawDetail?.state,
  //   txResult,
  //   setBankWithdrawStatus,
  //   setTimeoutAtom,
  //   updateCWI,
  // ]);

  // useEffect(() => {
  //   if (bankWithdrawStatus?.status === BankWithdrawStatus.ERROR) {
  //     timeout2 = setTimeout(() => {
  //       setBankWithdrawStatus({
  //         status: BankWithdrawStatus.IDLE,
  //       });
  //       setError('');
  //     }, 5000);
  //   } else
  //   if (bankWithdrawStatus?.status === BankWithdrawStatus.BRIDGING) {
  //     if (timeout !== undefined) {
  //       clearTimeout(timeout);
  //     }
  //     if (timeout2 !== undefined) {
  //       clearTimeout(timeout2);
  //     }
  //   }
  // }, [bankWithdrawStatus?.status, setBankWithdrawStatus, setError]);

  // useEffect(() => {
  //   if (!withdrawIdAtom && !withdrawId && !isRealError && !isWithdrawPending) {
  //     setBankWithdrawStatus({
  //       status: BankWithdrawStatus.IDLE,
  //     });
  //   }
  // }, [
  //   isRealError,
  //   isWithdrawPending,
  //   setBankWithdrawStatus,
  //   withdrawIdAtom,
  //   withdrawId,
  // ]);

  useEffect(() => {
    if (step !== WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT)) {
      return;
    }

    if (!withdrawIdAtom) {
      setWithdrawId(undefined);
    }
  }, [withdrawIdAtom, setWithdrawId, step, WithdrawSteps]);

  // useEffect(() => {
  //   if (step !== WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT)) {
  //     return;
  //   }
  //   if (!showResult && !error) {
  //     setTitle(undefined);
  //     setMessage(undefined);
  //   }
  // }, [showResult, error, step, WithdrawSteps]);

  // useEffect(() => {
  //   if (step !== WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT)) {
  //     return;
  //   }
  //   if (withdrawIdAtom && !error) {
  //     // setShowResult(true);
  //     setTitle(undefined);
  //     setMessage(undefined);
  //   }
  // }, [WithdrawSteps, error, step, withdrawIdAtom]);

  useEffect(() => {
    if (showResult || isWithdrawPending || withdrawId || withdrawIdAtom) {
      if (isRealError) {
        // setMessage(error);
        if (
          step === WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT) &&
          !isLoading
        ) {
          setWithdrawId(undefined);
          setWithdrawIdAtom(undefined);
          updateCWI({ withdraw_id: '' });
          // if (!withdrawDetail?.state) {
          //   if (withdrawId) {
          //     // const timeout = setTimeout(() => {
          //     setWithdrawIdAtom(withdrawId);
          //     //   clearTimeout(timeout);
          //     // }, 1500);
          //   }
          // } else {
          //   setWithdrawId(undefined);
          //   setWithdrawIdAtom(undefined);
          //   // setTitle(t(formatUnderlinedString(withdrawDetail.state)!));
          //   // setMessage(
          //   //   `${withdrawDetail.amount || ''} ${withdrawDetail?.destination.currency} sent to ${
          //   //     externalAccount?.account_type === 'clabe'
          //   //       ? desensitize2(externalAccount?.clabe?.last_4)
          //   //       : externalAccount?.account_type === 'iban'
          //   //         ? desensitize2(externalAccount?.iban?.last_4)
          //   //         : desensitize2(externalAccount?.account?.last_4)
          //   //   }`,
          //   // );
          // }
        }
      } else {
        if (
          step === WithdrawSteps?.indexOf(WithdrawStep.SET_AMOUNT) &&
          !isLoading
        ) {
          if (!withdrawDetail?.state) {
            if (withdrawId) {
              // const timeout = setTimeout(() => {
              setWithdrawIdAtom(withdrawId);
              updateCWI({ withdraw_id: withdrawId });
              //   clearTimeout(timeout);
              // }, 1500);
            }
          } else {
            // let finalExternalAccount = externalAccount;
            // if (!finalExternalAccount) {
            //   finalExternalAccount = externalAccounts?.find(
            //     (option) => option.id === externalAccountId,
            //   );
            // }
            // const message = `
            // ${t('Withdrawing to')} ${
            //   finalExternalAccount?.account_type === 'clabe'
            //     ? desensitize2(finalExternalAccount?.clabe?.last_4)
            //     : finalExternalAccount?.account_type === 'iban'
            //       ? desensitize2(finalExternalAccount?.iban?.last_4)
            //       : desensitize2(finalExternalAccount?.account?.last_4)
            // }`;
            // setBankWithdrawStatus({
            //   status:
            //     withdrawDetail?.state === 'payment_processed'
            //       ? BankWithdrawStatus.COMPLETED
            //       : BankWithdrawStatus.WITHDRAWING,
            //   ...(withdrawDetail?.state !== 'payment_processed'
            //     ? { message }
            //     : {
            //         amount:
            //           withdrawValue?.core.pay.amountInNative ||
            //           withdrawDetail?.source_deposit_instructions.amount ||
            //           withdrawDetail?.amount,
            //         token:
            //           selectedToken?.displaySymbol || selectedToken?.symbol,
            //       }),
            //   currentStep: 2,
            //   totalSteps: 2,
            // });
          }
        }
      }
    }
  }, [
    WithdrawSteps,
    address,
    amount,
    isRealError,
    externalAccount?.account_type,
    externalAccount?.account?.last_4,
    externalAccount?.iban?.last_4,
    externalAccount?.clabe?.last_4,
    isLoading,
    isWithdrawPending,
    selectedToken?.displaySymbol,
    selectedToken?.symbol,
    setWithdrawIdAtom,
    setBankWithdrawStatus,
    showResult,
    step,
    t,
    withdrawDetail?.amount,
    withdrawDetail?.destination.currency,
    withdrawDetail?.state,
    withdrawDetail?.source_deposit_instructions.amount,
    withdrawId,
    withdrawIdAtom,
    withdrawValue?.core.pay.amountInNative,
    externalAccount,
    externalAccounts,
    externalAccountId,
    updateCWI,
  ]);

  return (
    <div
      className={cn(
        'flex w-full flex-1 flex-col gap-9 overflow-hidden px-3 pt-8 pb-5',
      )}
    >
      {showResult ? (
        <TxResult
          isLoading={
            (isLoading ||
              isWithdrawPending ||
              isWithdrawStatePending ||
              isGetWithdrawDetailLoading) &&
            !error
          }
          icon={
            withdrawId && !withdrawIdAtom && !isLoading && !error ? (
              <SuccessIcon className="size-[90px]" />
            ) : undefined
          }
          title={
            withdrawId && !withdrawIdAtom && !isLoading && !error
              ? t('Sent')
              : title
          }
          message={message}
          error={
            error ||
            (!isWithdrawStatePending &&
            withdrawDetail?.state &&
            withdrawDetail.state !== 'payment_processed'
              ? message
              : undefined)
          }
          loadingButtonText={
            title || title === '' ? t('Withdrawing_with_dots') : undefined
          }
          button={
            ((withdrawId && !withdrawIdAtom && !isLoading) ||
              isGetWithdrawDetailLoading) &&
            !error ? (
              <Button disabled={true} className="flex-1 rounded-full">
                {t('Withdrawing_with_dots')}
              </Button>
            ) : undefined
          }
          txId={txResult?.txId}
          chain={txResult?.chain ?? 'solana'}
          type="send"
          onClose={handleGoBack}
          onTryAgain={
            !error &&
            !isWithdrawStatePending &&
            withdrawDetail?.state &&
            withdrawDetail.state !== 'payment_processed'
              ? handleFiatWithdraw
              : handleSend
          }
        />
      ) : (
        <div className="flex flex-col">
          <AmountInput
            form={form}
            handleChangeAmount={handleChangeAmount}
            handleClickMax={handleClickMax}
            currentEditing={currentEditing}
            handleSwitchEditing={handleSwitchEditing}
            tokenSymbol={
              (selectedToken?.displaySymbol || selectedToken?.symbol) ?? ''
            }
            tokenDecimals={selectedToken?.decimals ?? 0}
          />
          <TokenSelect
            selectedToken={selectedToken}
            forWithdraw={true}
            hyperliquidWithdrawAllowance={hyperliquidWithdrawAllowance}
          />
          {withdrawToType !== WithdrawToType.FIAT &&
            walletAddressType === WalletAddressType.INPUT && (
              <WalletAddressInput address={address} />
            )}
          {withdrawToType !== WithdrawToType.FIAT &&
            walletAddressType === WalletAddressType.WALLET &&
            address && (
              <WalletAddressInput
                walletType={walletType as WalletType}
                address={address}
              />
            )}
          {selectedToken?.address === SOLANA_MINT &&
            networkType === NetworkType.HYPERLIQUID && (
              <SolToHyperliquidExchangeMessage
                solAmountInNative={amount}
                targetAmountInNative={usdcAmount}
                targetTokenSymbol="USDC"
                className="mt-4"
              />
            )}
          {isUnitSupportedToken && (
            <HyperunitTip symbol={selectedToken?.symbol ?? ''} />
          )}
          {/* {addressType === 'solana' &&
            withdrawToType !== WithdrawToType.FIAT && (
              <div className="mt-4 flex items-center gap-1">
                <Info className="size-3 text-slate-500" />
                <span className="text-[13px] text-slate-500">
                  {t('Solana_transfer_time_withdraw', {
                    time: estimateBridgeTime,
                  })}
                </span>
              </div>
            )} */}

          {withdrawToType === WithdrawToType.FIAT &&
            fiatWithdrawMethod !== FiatWithdrawMethod.COINBASE && (
              <div>
                <div className="space-y-[7px] pt-4">
                  <div className="text-xs text-slate-500">
                    {t('Bank Account')}
                  </div>
                  <Select
                    value={selectedExternalAccountId ?? '-'}
                    onValueChange={(value) =>
                      setSelectedExternalAccountId(value)
                    }
                  >
                    <SelectTrigger className="border-white-100 bg-white-300 h-14! w-full flex-1 items-center! hover:bg-white/8">
                      <SelectValue>
                        <div className="flex h-full items-center justify-center gap-2">
                          <span className="flex items-center justify-center rounded-full bg-white/5 text-sm text-slate-500">
                            <IconBank className="size-7" />
                          </span>
                          {selectedExternalAccountId ? (
                            <div className="flex flex-col gap-0.5">
                              <div className="text-left text-sm text-slate-50">
                                {selectedExternalAccount?.bank_name}
                              </div>
                              <div className="text-left text-xs text-slate-500">
                                {desensitize2(
                                  selectedExternalAccount?.account_type ===
                                    'iban'
                                    ? selectedExternalAccount?.iban?.last_4
                                    : selectedExternalAccount?.account_type ===
                                        'clabe'
                                      ? selectedExternalAccount?.clabe?.last_4
                                      : selectedExternalAccount?.account
                                          ?.last_4,
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-500">
                              {t('No bank account added')}
                            </span>
                          )}
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="border-white-100">
                      {externalAccounts?.map((item) => (
                        <SelectItem
                          key={item.id}
                          value={item.id}
                          className="hover:bg-white-100 flex h-14! items-center!"
                        >
                          <div className="flex h-full items-center justify-center gap-2">
                            <span className="flex items-center justify-center rounded-full bg-white/5 text-sm text-slate-500">
                              <IconBank className="size-7" />
                            </span>
                            <div className="flex flex-col gap-0.5">
                              <div className="text-left text-sm text-slate-50">
                                {item.bank_name}
                              </div>
                              <div className="text-left text-xs text-slate-500">
                                {desensitize2(
                                  item.account_type === 'iban'
                                    ? item.iban?.last_4
                                    : item.account_type === 'clabe'
                                      ? item.clabe?.last_4
                                      : item.account?.last_4,
                                )}
                              </div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                      <div
                        className="flex h-14 cursor-pointer items-center"
                        onClick={handleAddBankAccount}
                      >
                        <div className="text-brand-primary flex items-center gap-2 pl-2 text-sm">
                          <Plus className="text-brand-primary size-4" />
                          {t('Add a bank account')}
                        </div>
                      </div>
                    </SelectContent>
                  </Select>
                </div>
                {selectedExternalAccount?.currency === 'usd' && (
                  <div className="space-y-[7px] pt-4">
                    <div className="flex justify-between">
                      <div className="text-xs text-slate-500">
                        {t('Payment Rail')}
                      </div>
                      <div className="text-xs text-slate-500">
                        {t(
                          selectedExternalAccount?.currency === 'usd' ||
                            selectedExternalAccount?.currency === 'eur'
                            ? '$1 Minimum'
                            : '',
                        )}
                      </div>
                    </div>
                    <div className="flex">
                      {['ACH', 'Wire'].map((item) => (
                        <div
                          key={item}
                          className={cn(
                            'flex-1 cursor-pointer rounded-md px-3 py-[5px] text-center text-[#fafafa]',
                            currentPaymentRail === item
                              ? 'border border-white/2 bg-white/5'
                              : 'border border-transparent opacity-50',
                          )}
                          onClick={() => setCurrentPaymentRail(item)}
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                    <div className="mb-2 flex items-center gap-1.5 px-[2px] pt-1 text-xs text-slate-500">
                      <ErrorIcon className="size-3" />
                      <div>
                        {t('Processing time:')}{' '}
                        {t(
                          currentPaymentRail === 'ACH'
                            ? 'same day - 1 business day'
                            : currentPaymentRail === 'Wire'
                              ? '~1 hour after sending'
                              : '',
                        )}{' '}
                        <Link
                          href={
                            'https://apidocs.bridge.xyz/platform/orchestration/more/cutoffs'
                          }
                          className="underline"
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {t('Learn more')}
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          {/* {isBridgeBalanceInsufficient !== null && (
            <div className="mt-4 flex items-start gap-1.5 text-xs text-slate-500">
              <div className="flex h-4 items-center">
                {Number(payAmountInNative) > 200000 ||
                isBridgeBalanceInsufficient ? (
                  <IconError className="size-3" />
                ) : (
                  <IconInfo className="size-3 text-slate-500" />
                )}
              </div>
              <div
                className={
                  Number(payAmountInNative) >= 200000 ||
                  isBridgeBalanceInsufficient
                    ? 'text-red-100'
                    : 'text-slate-500'
                }
              >
                {t(
                  Number(payAmountInNative) >= 200000
                    ? 'exceed_bridge_limit'
                    : isBridgeBalanceInsufficient
                      ? 'exceed_bridge_balance'
                      : 'fast_bridge_tip',
                )}
              </div>
              {t(
                isBridgeBalanceInsufficient
                  ? 'slow_bridge_tip'
                  : 'fast_bridge_tip',
              )}
            </div>
          )} */}
          {withdrawToType === WithdrawToType.CRYPTO ? (
            <Button
              disabled={sendButtonDisabled}
              className="mt-4 w-full rounded-full"
              size="lg"
              onClick={() => handleSend()}
            >
              {buttonText}
            </Button>
          ) : (
            <Button
              disabled={
                isCoinbaseFlow
                  ? isCoinbaseDisabled
                  : !selectedExternalAccountId ||
                    isWithdrawPending ||
                    bankWithdrawStatus.status ===
                      BankWithdrawStatus.WITHDRAWING ||
                    // !!(withdrawId || withdrawIdAtom) ||
                    !form.watch('core.pay.amountInNative') ||
                    form.watch('core.pay.amountInNative') === 'NaN' ||
                    form.watch('core.pay.amountInNative') === '0' ||
                    ((selectedExternalAccount?.currency === 'usd' ||
                      selectedExternalAccount?.currency === 'eur') &&
                      Number(form.watch('core.pay.amountInNative')) < 1.01) ||
                    (selectedExternalAccount?.currency === 'mxn' &&
                      Number(form.watch('core.pay.amountInNative')) < 50.5) ||
                    Number(form.watch('core.pay.amountInNative')) >
                      Number(selectedToken?.displayAmount) ||
                    Number(form.watch('core.pay.amountInNative')) > 5500000
              }
              className="mt-4 w-full rounded-full"
              size="lg"
              onClick={handleFiatWithdraw}
            >
              {isCoinbaseFlow ? (
                <>
                  {t('Continue on Coinbase')}{' '}
                  <IconOpenLink className="ml-1 size-4" />
                </>
              ) : (
                <>
                  {(isWithdrawPending ||
                    // withdrawId ||
                    // withdrawIdAtom ||
                    bankWithdrawStatus.status ===
                      BankWithdrawStatus.WITHDRAWING) && (
                    <Loader2 className="animate-spin" />
                  )}{' '}
                  {t(
                    isWithdrawPending ||
                      // withdrawId ||
                      // withdrawIdAtom ||
                      bankWithdrawStatus.status ===
                        BankWithdrawStatus.WITHDRAWING
                      ? 'Processing_with_dots'
                      : !(
                            !form.watch('core.pay.amountInNative') ||
                            form.watch('core.pay.amountInNative') === 'NaN' ||
                            form.watch('core.pay.amountInNative') === '0'
                          )
                        ? (selectedExternalAccount?.currency === 'usd' ||
                            selectedExternalAccount?.currency === 'eur') &&
                          Number(form.watch('core.pay.amountInNative')) < 1.01
                          ? 'Minimum $1 required'
                          : selectedExternalAccount?.currency === 'mxn' &&
                              Number(form.watch('core.pay.amountInNative')) <
                                50.5
                            ? 'Minimum $50 required'
                            : Number(form.watch('core.pay.amountInNative')) >
                                Number(selectedToken?.displayAmount)
                              ? 'Insufficient Balance'
                              : Number(form.watch('core.pay.amountInNative')) >
                                  5500000
                                ? 'Amount Too Large'
                                : 'Withdraw'
                        : 'Withdraw',
                  )}
                </>
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Send;
