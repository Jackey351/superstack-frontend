import { SOLANA_MINT, SOLANA_USDC_MINT } from '@/constants';
import { defaultValues } from '@/services/OrderService/formSchema';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Network, useWallet } from 'superstack-wallet-sdk';
import {
  ChainType,
  DepositStatus,
  DepositStep,
  NetworkV2,
  selectedTokenIdAtom,
  useActiveWalletAddress,
  useDepositAmount,
  useDepositStatus,
  useDepositStep,
  useNetworkV2,
  useSelectedChain,
  useTargetChain,
  useWalletTokenList,
} from '../store';
import { useDepositEvmUsdc } from './depositEvmUsdc';
import { useDepositSol } from './depositSol';
import { useDepositSolToken } from './depositSolToken';
import { fetchActivity, recordLighterDepositActivity } from '@/api/activity';
import { useButtonStatus } from '@/components/ActiveWallet/hooks/use-send/useButtonStatus';
import { formatBridgeErrorMessage } from '@/lib/utils';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
  TradeCalculatorFormFieldValues,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { OrderType } from '@/services/OrderService/types';
import { useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { useSelectedDepositToken } from '../store/useSelectedDepositToken';
import { useDepositEvmUsde } from './depositEvmUsde';
import {
  getAccountIndex,
  getAccountInfo,
  getForwardAddress,
  lighterService,
} from '@/services/lighter';
import { retry } from '@/lib/retry';
import useDepositWithDebridge from './useDepositWithDebridge';
// import { useGas } from '@/services/evm/hooks/useGas';
import { useActiveWallet } from '@/context/wallet';
import { useDepositHyperEvmToken } from './depositHyperEvmToken';
// import { evmWalletService } from '@/services/evm';

let timeout: NodeJS.Timeout | undefined;
export function _setTimeout(_timeout: NodeJS.Timeout) {
  timeout = _timeout;
}
let getBridgeStatusInterval: NodeJS.Timeout | undefined;

export function useDeposit() {
  const { wallet: receiptWallet } = useActiveWallet();
  const { walletInfo } = useWallet();
  const [activeWalletAddress] = useActiveWalletAddress();
  const [selectedTokenInfo] = useSelectedDepositToken();
  const [depositAmount, setDepositAmount] = useDepositAmount();
  const [currentStep] = useDepositStep();
  const [networkV2] = useNetworkV2();
  const { solanaForwardAddress, evmForwardAddress } = getForwardAddress();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentEditing, setCurrentEditing] = useState<'usd' | 'native'>(
    'native',
  );
  const accountInfo = getAccountInfo();
  const ethereumAddress = receiptWallet?.ethereumAddress;
  const solanaAddress = receiptWallet?.solanaAddress;
  // const handleGas = useGas();

  const [isFreshHyperliquidAccount, setIsFreshHyperliquidAccount] =
    useState(false);
  const [txResult, setTxResult] = useState<{
    txId: string;
    chain: 'solana' | 'hyperliquid' | ChainType;
  } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const { depositSol } = useDepositSol();
  const { depositSolToken } = useDepositSolToken();
  const { transferUsdc } = useDepositEvmUsdc();
  const { bridgeEvmUsde } = useDepositEvmUsde();
  const { transferHyperEvmToken } = useDepositHyperEvmToken();
  const [selectedChain] = useSelectedChain();
  const [targetChain] = useTargetChain();
  const handleBridge = useBridge();
  const { buildQuoteAndSend } = useDepositWithDebridge();
  const t = useTranslations();

  // const ethForwardAddress =
  //   walletInfo?.wallets.find(
  //     (item) => item.network === 'Ethereum' && item.wallet_set === 'Forward-0',
  //   )?.address ?? '';

  // const evmForward1Address = receiptWallet?.forwardEthereumAddress;
  // const forward1SolanaAddress = receiptWallet?.forwardSolanaAddress;

  const evmForward1Address = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Ethereum && item.wallet_set === 'Forward-1',
  )?.address;
  const forward1SolanaAddress = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Solana && item.wallet_set === 'Forward-1',
  )?.address;

  const { data: tokenSelectionList, refetch: refetchTokenBalance } =
    useWalletTokenList();
  const [, setSelectedTokenId] = useAtom(selectedTokenIdAtom);
  const [, setDepositStatus] = useDepositStatus();
  const accountIndex = getAccountIndex();

  const selectedToken = useMemo(() => {
    return tokenSelectionList?.find(
      (token) => token.id === selectedTokenInfo?.id,
    );
  }, [tokenSelectionList, selectedTokenInfo]);

  const payBalance = useMemo(() => {
    return selectedToken?.displayAmount ?? '0';
  }, [selectedToken?.displayAmount]);

  const form = useForm<TradeCalculatorFormFieldValues>({
    resolver: zodResolver(DEFAULT_TRADE_SCHEMA),
    defaultValues: DEFAULT_TRADE_VALUES,
  });

  useEffect(() => {
    if (
      currentStep === DepositStep.SELECT_PROVIDER ||
      currentStep === DepositStep.CARD_DEPOSIT
    ) {
      if (depositAmount && depositAmount !== '0') {
        form.setValue('core.pay.amountInNative', depositAmount);
      }
    }
  }, [currentStep, depositAmount, form]);

  const calculator = useTradeCalculator({
    tokenId: selectedToken?.symbol ?? '',
    source: 'DepositModal',
    isOpenPosition: true,
    orderType: OrderType.MARKET,
    leverage: 1,
    customFormatter: {},
    form,
    payBalanceAmountInNative: payBalance,
    payDecimals: selectedToken?.decimals ?? 6,
    payMarketPriceInUSD: selectedToken?.usdPrice?.toString() ?? '1',
    payMarketMarketCapInUSD: '1',
    receiveMarketPriceInUSD: '1',
    receiveDecimals: 0,
    receiveBalanceAmountInNative: '0',
  });

  const { disabled: buttonDisabled, buttonText } = useButtonStatus({
    type: 'deposit',
    form,
    defaultButtonText: t('Deposit'),
    loadingText: t('Depositing_with_dots'),
    loading: isLoading,
    payBalanceAmount: payBalance,
  });

  useEffect(() => {
    (async () => {
      if (ethereumAddress && solanaAddress) {
        const [activites, solanaActivites] = await Promise.all([
          fetchActivity({
            wallet_address: ethereumAddress,
          }),
          fetchActivity({
            wallet_address: solanaAddress,
          }),
        ]);
        const list = [...activites.data, ...solanaActivites.data];
        setIsFreshHyperliquidAccount(list.length === 0);
      }
    })();
  }, [ethereumAddress, solanaAddress]);

  useEffect(() => {
    form.setValue(
      'core.pay.priceInUSD',
      selectedToken?.usdPrice?.toString() ?? '1',
    );
  }, [form, selectedToken?.usdPrice]);

  useEffect(() => {
    if (!ethereumAddress && getBridgeStatusInterval) {
      clearInterval(getBridgeStatusInterval);
      getBridgeStatusInterval = undefined;
    }
  }, [ethereumAddress]);

  useEffect(() => {
    if (accountIndex === -1) {
      return;
    }
    const retryRequestChangeKeyStr = localStorage.getItem(
      'retry_request_change_key',
    );
    if (retryRequestChangeKeyStr) {
      const retryRequestChangeKey = JSON.parse(retryRequestChangeKeyStr);
      if (retryRequestChangeKey) {
        retry(() =>
          receiptWallet?.walletAPI?.lighterChangeKey({
            lighter_account_index: accountIndex!,
            wallet_address: receiptWallet?.ethereumAddress,
          }),
        )
          .then(() => {
            localStorage.removeItem('retry_request_change_key');
          })
          .catch(() => {});
      }
    }
  }, [accountIndex, receiptWallet]);

  useEffect(() => {
    const accountOpening = async () => {
      const lighterFirstDepositBridgeId = localStorage.getItem(
        'lighter_first_deposit_bridge_id',
      );
      if (
        !getBridgeStatusInterval &&
        lighterFirstDepositBridgeId &&
        ethereumAddress
      ) {
        const res = await lighterService.getBridgeStatus(ethereumAddress!);
        if (
          res?.find(
            (item) =>
              String(item.id) === lighterFirstDepositBridgeId &&
              item.status === 'completed',
          )
        ) {
          const accountList = await lighterService.getAccountList(
            ethereumAddress!,
          );
          const accountIndex = accountList[0].account_index;
          try {
            await retry(() =>
              receiptWallet?.walletAPI?.lighterChangeKey({
                lighter_account_index: accountIndex!,
                wallet_address: receiptWallet?.ethereumAddress,
              }),
            );
            localStorage.removeItem('retry_request_change_key');
          } catch (_error) {
            localStorage.setItem(
              'retry_request_change_key',
              JSON.stringify(true),
            );
          }
          if (getBridgeStatusInterval) {
            clearInterval(getBridgeStatusInterval);
            getBridgeStatusInterval = undefined;
          }
          localStorage.removeItem('lighter_first_deposit_bridge_id');
        }
      }
    };
    accountOpening();
    getBridgeStatusInterval = setInterval(() => {
      accountOpening();
    }, 5000);
  }, [ethereumAddress, receiptWallet]);

  const handleChangeAmount = useCallback(
    (inputValue: string) => {
      if (currentEditing === 'usd') {
        calculator.handlePayAmountInUSDChange({
          value: inputValue,
        });
      } else {
        calculator.handlePayAmountInNativeChange({
          value: inputValue,
        });
      }
      setDepositAmount(inputValue);
    },
    [currentEditing, calculator, setDepositAmount],
  );

  const handleSwitchEditing = useCallback(() => {
    setCurrentEditing((prev) => (prev === 'usd' ? 'native' : 'usd'));
  }, []);

  const handleClickMax = useCallback(() => {
    const maxAmount =
      currentEditing === 'usd'
        ? (selectedToken?.amountUSD ?? '0')
        : (selectedToken?.displayAmount ?? '0');
    handleChangeAmount(maxAmount);
  }, [
    currentEditing,
    handleChangeAmount,
    selectedToken?.amountUSD,
    selectedToken?.displayAmount,
  ]);

  const handleFinish = useCallback(() => {
    setShowResult(false);
    setError('');
    setTxResult(null);
    // setDepositAmount('');
    setDepositAmount('0');
    // Reset all amount-related fields
    form.setValue('core.pay.amountInNative', '0');
    form.setValue('core.pay.amountInUSD', '0');
    form.reset(defaultValues);
    form.setValue(
      'core.pay.priceInUSD',
      selectedToken?.usdPrice?.toString() ?? '1',
    ); // or can not deposit again;

    // // Reset deposit status
    const timeout = setTimeout(() => {
      setDepositStatus({
        status: DepositStatus.IDLE,
      });
    }, 5000);
    _setTimeout(timeout);
  }, [form, selectedToken?.usdPrice, setDepositAmount, setDepositStatus]);

  useEffect(() => {
    window.addEventListener('deposit-finished', () => {
      handleFinish();
    });
  }, [handleFinish]);

  // Reset amount when selected token changes
  // useEffect(() => {
  //   if (
  //     currentStep === DepositStep.SELECT_PROVIDER ||
  //     currentStep === DepositStep.CARD_DEPOSIT
  //   ) {
  //     return;
  //   }
  //   setDepositAmount('0');
  // }, [currentStep, selectedToken, form, setDepositAmount]);

  const handleDepositUsdc = async () => {
    if (
      !receiptWallet ||
      !selectedToken ||
      !depositAmount ||
      parseFloat(depositAmount) <= 0
    ) {
      return;
    }

    setIsLoading(true);
    // setShowResult(true);
    try {
      if (timeout !== undefined) {
        clearTimeout(timeout);
        timeout = undefined;
      }

      setSelectedTokenId(selectedToken?.id ?? '');
      setError('');

      // Set initial deposit status
      const fromChainName =
        selectedChain === ChainType.SOLANA ? 'Solana' : selectedChain;
      const totalSteps =
        targetChain === ChainType.HYPERCORE ||
        targetChain === ChainType.HYPERCORE_SPOT
          ? 2
          : targetChain === ChainType.LIGHTER
            ? 3
            : 1;

      const toChainName =
        targetChain === ChainType.HYPERCORE
          ? 'HyperCore'
          : targetChain === ChainType.HYPERCORE_SPOT
            ? 'HyperCore Spot'
            : targetChain === ChainType.LIGHTER
              ? 'Lighter'
              : targetChain;

      const value = form.getValues();
      if (selectedChain === ChainType.SOLANA) {
        setDepositStatus({
          status: DepositStatus.SIGNING,
          currentStep: 1,
          totalSteps,
        });
        if (selectedToken?.address === SOLANA_MINT) {
          const txId = await depositSol(
            targetChain === ChainType.HYPERCORE ||
              targetChain === ChainType.HYPERCORE_SPOT
              ? forward1SolanaAddress!
              : receiptWallet.solanaAddress!,
            value.core.pay.amountInNativeDecimals,
            () => {
              setDepositStatus({
                status: DepositStatus.DEPOSITING,
                currentStep: 2,
                totalSteps,
                fromChainName,
                toChainName,
              });
            },
          );

          if (
            targetChain === ChainType.HYPERCORE ||
            targetChain === ChainType.HYPERCORE_SPOT
          ) {
            // Update status to bridging
            setDepositStatus({
              status: DepositStatus.BRIDGING,
              currentStep: 3,
              totalSteps,
              toChainName,
            });

            // bridge sol to hyperCore
            const bridgeTxResp = await handleBridge({
              uiAmount: value.core.pay.amountInNative,
              sourceNetwork: 'solana',
              sourceAddress: forward1SolanaAddress!,
              targetNetwork: 'hypercore',
              targetAddress: receiptWallet.ethereumAddress!,
              depositTxHash: txId,
            });
            console.log('bridgeTxResp', bridgeTxResp);
            if (targetChain === ChainType.HYPERCORE_SPOT) {
              await collectHyperliquidBalance({
                walletAddress: receiptWallet.ethereumAddress!,
                direction: 'toSpot',
                amount: value.core.pay.amountInUSD,
                mainAddressForSigner: receiptWallet.ethereumMainAddress!,
                isUnifiedMode: receiptWallet.isMainUnifiedMode!,
              });
            }
          }
          setTxResult({ txId, chain: 'solana' });
          setIsFreshHyperliquidAccount(false);
          const interval = setInterval(async () => {
            const res = await refetchTokenBalance?.();
            if (res?.displayAmount !== payBalance) {
              clearInterval(interval);
            }
          }, 5000);
        } else {
          if (targetChain === ChainType.LIGHTER) {
            await depositSolToken(
              selectedToken.address,
              value.core.pay.amountInNativeDecimals,
              selectedToken.decimals,
              () => {
                setDepositStatus({
                  status: DepositStatus.DEPOSITING,
                  currentStep: 2,
                  totalSteps,
                  fromChainName,
                  toChainName,
                });
              },
              targetChain === ChainType.LIGHTER
                ? undefined
                : targetChain === ChainType.HYPERCORE ||
                    targetChain === ChainType.HYPERCORE_SPOT
                  ? forward1SolanaAddress!
                  : receiptWallet.solanaAddress!,
              targetChain === ChainType.LIGHTER
                ? solanaForwardAddress
                : undefined,
            );
          } else {
            if (!selectedToken.address) {
              return;
            }
            if (Number(value.core.pay.amountInNative) > 5500000) {
              await depositSolToken(
                selectedToken.address,
                value.core.pay.amountInNativeDecimals,
                selectedToken.decimals,
                () => {
                  setDepositStatus({
                    status: DepositStatus.DEPOSITING,
                    currentStep: 2,
                    totalSteps,
                    fromChainName,
                    toChainName,
                  });
                },
                targetChain === ChainType.HYPERCORE ||
                  targetChain === ChainType.HYPERCORE_SPOT
                  ? forward1SolanaAddress!
                  : receiptWallet.solanaAddress!,
              );
              setDepositStatus({
                status: DepositStatus.BRIDGING,
                currentStep: 3,
                totalSteps,
                toChainName,
              });
            } else {
              // await handleGas();
              // await evmWalletService.transfer(
              //   ARBITRUM_HYPERCORE_BRIDGE,
              //   '5',
              //   HYPERLIQUID_USDC_MINT,
              //   'USDC',
              // );
              // return;
              const txId = await buildQuoteAndSend({
                toAddress: receiptWallet.ethereumAddress!,
                amountInNativeDecimals: value.core.pay.amountInNativeDecimals,
                sourceChain: selectedChain,
                targetChain,
                selectedToken,
                setSigningStatus: () => {
                  setDepositStatus({
                    status: DepositStatus.SIGNING,
                    currentStep: 1,
                    totalSteps,
                  });
                },
                setBridgingStatus: () => {
                  setDepositStatus({
                    status: DepositStatus.BRIDGING,
                    currentStep: 2,
                    totalSteps,
                    fromChainName,
                    toChainName,
                  });
                },
              });

              await handleBridge({
                uiAmount: value.core.pay.amountInNative,
                sourceNetwork: 'arb_usdc',
                sourceAddress: receiptWallet.ethereumAddress!,
                targetNetwork: 'hypercore',
                targetAddress: receiptWallet.ethereumAddress!,
                depositTxHash: txId,
                bridge: 'hyperliquid_deposit',
              });

              setDepositStatus({
                status: DepositStatus.COMPLETED,
                currentStep: 3,
                totalSteps,
                toChainName,
              });
            }
          }

          if (targetChain === ChainType.LIGHTER) {
            setDepositStatus({
              status: DepositStatus.BRIDGING,
              currentStep: 3,
              totalSteps,
              toChainName,
            });
            const source_chain_id = '101';
            await new Promise((r) => {
              getBridgeStatusInterval = setInterval(async () => {
                const res = await lighterService.getBridgeStatus(
                  ethereumAddress!,
                );
                if (
                  !accountInfo &&
                  !localStorage.getItem('lighter_first_deposit_bridge_id')
                ) {
                  const pendingDeposit = res?.find(
                    (item) =>
                      item.status === 'pending' &&
                      item.source_chain_id === source_chain_id,
                  );
                  if (pendingDeposit) {
                    localStorage.setItem(
                      'lighter_first_deposit_bridge_id',
                      String(pendingDeposit.id),
                    );
                  }
                }
                if (
                  res?.find(
                    (item) =>
                      item.status === 'completed' &&
                      item.source_chain_id === source_chain_id,
                  ) &&
                  !res?.find(
                    (item) =>
                      item.status === 'pending' &&
                      item.source_chain_id === source_chain_id,
                  )
                ) {
                  if (getBridgeStatusInterval) {
                    clearInterval(getBridgeStatusInterval);
                    getBridgeStatusInterval = undefined;
                  }
                  localStorage.removeItem('lighter_first_deposit_bridge_id');
                  setDepositStatus({
                    status: DepositStatus.COMPLETED,
                    token: selectedToken?.symbol ?? '',
                    amount: value.core.pay.amountInNative,
                  });
                  timeout = setTimeout(() => {
                    setDepositStatus({
                      status: DepositStatus.IDLE,
                    });
                  }, 5000);
                  const accountList = await lighterService.getAccountList(
                    ethereumAddress!,
                  );
                  const accountIndex = accountList[0].account_index;
                  try {
                    await retry(() =>
                      receiptWallet?.walletAPI?.lighterChangeKey({
                        lighter_account_index: accountIndex!,
                        wallet_address: receiptWallet?.ethereumAddress,
                      }),
                    );
                    localStorage.removeItem('retry_request_change_key');
                  } catch (_error) {
                    localStorage.setItem(
                      'retry_request_change_key',
                      JSON.stringify(true),
                    );
                  }
                  recordLighterDepositActivity({
                    accountIndex: accountIndex,
                    l1Address: ethereumAddress!,
                  });
                  r('');
                } else if (
                  res?.find(
                    (item) =>
                      item.status === 'error' &&
                      item.source_chain_id === source_chain_id,
                  ) &&
                  !res?.find(
                    (item) =>
                      item.status === 'pending' &&
                      item.source_chain_id === source_chain_id,
                  )
                ) {
                  clearInterval(getBridgeStatusInterval);
                  getBridgeStatusInterval = undefined;
                  localStorage.removeItem('lighter_first_deposit_bridge_id');
                  r('');
                  throw new Error(
                    res?.find((item) => item.status === 'error')?.description,
                  );
                }
              }, 5000);
            });
          }

          setIsFreshHyperliquidAccount(false);
          const interval = setInterval(async () => {
            const res = await refetchTokenBalance?.();
            if (res?.displayAmount !== payBalance) {
              clearInterval(interval);
            }
          }, 5000);
        }
      } else if (targetChain === ChainType.LIGHTER) {
        // for evm， only usdc is supported now. Transfer usedc to evm forward address
        const txId = await transferUsdc(
          selectedChain!,
          targetChain === ChainType.LIGHTER
            ? evmForwardAddress
            : evmForward1Address!,
          value.core.pay.amountInNative,
          selectedToken.decimals,
        );
        setTxResult({ txId: txId ?? '', chain: selectedChain! });
        setIsFreshHyperliquidAccount(false);
        refetchTokenBalance?.();
      } else if (selectedChain === ChainType.HYPEREVM) {
        const txId = await transferHyperEvmToken(
          selectedChain!,
          selectedToken,
          value.core.pay.amountInNative,
          targetChain,
        );
        setTxResult({ txId: txId ?? '', chain: selectedChain! });
        setIsFreshHyperliquidAccount(false);
        refetchTokenBalance?.();
        setDepositStatus({
          status: DepositStatus.COMPLETED,
          token: selectedToken?.symbol ?? '',
          amount: value.core.pay.amountInNative,
        });
        timeout = setTimeout(() => {
          setDepositStatus({
            status: DepositStatus.IDLE,
          });
        }, 5000);
      } else {
        if (Number(value.core.pay.amountInNative) > 5500000) {
          // for evm， only usdc is supported now. Transfer usedc to evm forward address
          const txId = await transferUsdc(
            selectedChain!,
            evmForward1Address!,
            value.core.pay.amountInNative,
            selectedToken.decimals,
          );
          setTxResult({ txId: txId ?? '', chain: selectedChain! });
          setIsFreshHyperliquidAccount(false);
          refetchTokenBalance?.();
        } else {
          // await evmWalletService.transfer(
          //   ARBITRUM_HYPERCORE_BRIDGE,
          //   '5',
          //   HYPERLIQUID_USDC_MINT,
          //   'USDC',
          // );
          // await handleGas();
          const txId = await buildQuoteAndSend({
            toAddress: receiptWallet.ethereumAddress!,
            amountInNativeDecimals: value.core.pay.amountInNativeDecimals,
            sourceChain: selectedChain,
            targetChain,
            selectedToken,
            setSigningStatus: () => {
              setDepositStatus({
                status: DepositStatus.SIGNING,
                currentStep: 1,
                totalSteps,
              });
            },
            setBridgingStatus: () => {
              setDepositStatus({
                status: DepositStatus.BRIDGING,
                currentStep: 2,
                totalSteps,
                fromChainName,
                toChainName,
              });
            },
          });

          await handleBridge({
            uiAmount: value.core.pay.amountInNative,
            sourceNetwork: 'arb_usdc',
            sourceAddress: receiptWallet.ethereumAddress!,
            targetNetwork: 'hypercore',
            targetAddress: receiptWallet.ethereumAddress!,
            depositTxHash: txId,
            bridge: 'hyperliquid_deposit',
          });

          setDepositStatus({
            status: DepositStatus.COMPLETED,
            currentStep: 3,
            totalSteps,
            toChainName,
          });
        }
      }

      // else if (selectedChain === ChainType.HYPEREVM) {
      //   const txId = await transferHyperEvmToken(
      //     selectedChain!,
      //     selectedToken,
      //     value.core.pay.amountInNative,
      //     targetChain,
      //   );
      //   setTxResult({ txId: txId ?? '', chain: selectedChain! });
      //   setIsFreshHyperliquidAccount(false);
      //   refetchTokenBalance?.();
      //   setDepositStatus({
      //     status: DepositStatus.COMPLETED,
      //     token: selectedToken?.symbol ?? '',
      //     amount: value.core.pay.amountInNative,
      //   });
      //   timeout = setTimeout(() => {
      //     setDepositStatus({
      //       status: DepositStatus.IDLE,
      //     });
      //   }, 5000);
      // } else {
      //   // for evm， only usdc is supported now. Transfer usedc to evm forward address
      //   const txId = await transferUsdc(
      //     selectedChain!,
      //     targetChain === ChainType.LIGHTER
      //       ? evmForwardAddress
      //       : evmForward1Address!,
      //     value.core.pay.amountInNative,
      //     selectedToken.decimals,
      //   );
      //   setTxResult({ txId: txId ?? '', chain: selectedChain! });
      //   setIsFreshHyperliquidAccount(false);
      //   refetchTokenBalance?.();
      // }

      // trigger deposit status confirm timeout
      window.dispatchEvent(new Event('deposit-status-confirm-timeout'));

      // Set completion status
      // setDepositStatus({
      //   status: DepositStatus.COMPLETED,
      //   currentStep: totalSteps,
      //   totalSteps,
      //   token: selectedToken?.symbol ?? '',
      //   amount: depositAmount,
      // });

      setSelectedTokenId('');

      handleFinish();

      // if (
      //   selectedChain === ChainType.SOLANA &&
      //   selectedToken?.address !== SOLANA_MINT
      // ) {
      // } else {
      //   //reset status
      //   handleFinish();
      // }
    } catch (error) {
      console.error('error', error);
      const errorMessage = formatBridgeErrorMessage(error);
      setError(errorMessage ?? t('Deposit Failed'));

      // Set error status
      setDepositStatus({
        status: DepositStatus.ERROR,
        ...(typeof error === 'object' &&
          error !== null &&
          'message' in error &&
          typeof error.message === 'string' &&
          (error.message.includes('has insufficient gas on Arbitrum') ||
            error.message.includes(
              'below HyperLiquid’s 5 USDC minimum deposit requirement',
            )) && {
            message: String(error.message),
          }),
      });
      timeout = setTimeout(() => {
        setDepositStatus({
          status: DepositStatus.IDLE,
        });
      }, 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDepositEvmUsde = async () => {
    if (
      !receiptWallet ||
      !selectedToken ||
      !depositAmount ||
      parseFloat(depositAmount) <= 0
    ) {
      return;
    }
    setIsLoading(true);
    try {
      setSelectedTokenId(selectedToken?.id ?? '');
      setError('');
      const txId = await bridgeEvmUsde(
        selectedChain!,
        activeWalletAddress as `0x${string}`,
        ethereumAddress ?? undefined,
        depositAmount,
      );
      setTxResult({ txId: txId ?? '', chain: selectedChain! });
      setIsFreshHyperliquidAccount(false);
      refetchTokenBalance?.();

      // Set completion status
      setDepositStatus({
        status: DepositStatus.COMPLETED,
        currentStep: 1,
        totalSteps: 1,
        token: selectedToken?.symbol ?? '',
        amount: depositAmount,
      });

      setSelectedTokenId('');
      //reset status
      handleFinish();
    } catch (error) {
      console.error('error', error);
      setError(
        typeof error === 'object' &&
          error !== null &&
          'msg' in error &&
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          typeof (error as any).msg === 'string'
          ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (error as any).msg.slice(0, 120)
          : t('Deposit Failed'),
      );

      // Set error status
      setDepositStatus({
        status: DepositStatus.ERROR,
      });
      timeout = setTimeout(() => {
        setDepositStatus({
          status: DepositStatus.IDLE,
        });
      }, 5000);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        dispatchEvent(new Event('start-bridge-listener'));
      }, 5000);
    }
  };

  const handleDeposit = async () => {
    if (
      selectedToken?.symbol === 'USDC' ||
      selectedChain === ChainType.HYPEREVM
    ) {
      await handleDepositUsdc();
    } else {
      await handleDepositEvmUsde();
    }
  };

  const depositButtonText = useMemo(() => {
    if (
      networkV2 === NetworkV2.Lighter &&
      Number(depositAmount) > 0 &&
      Number(depositAmount) < 5
    ) {
      return t('Amount_must_be_at_least_5_USDC');
    } else if (
      isFreshHyperliquidAccount &&
      Number(depositAmount) > 0 &&
      Number(depositAmount) < 1 &&
      selectedToken?.address === SOLANA_USDC_MINT
    ) {
      return t('Amount_must_be_at_least_1_USDC');
    } else if (isLoading) {
      return t('Processing_with_dots');
    } else if (buttonText) {
      return buttonText;
    }
    return t('Deposit');
  }, [
    networkV2,
    depositAmount,
    isFreshHyperliquidAccount,
    selectedToken?.address,
    isLoading,
    buttonText,
    t,
  ]);

  const depositButtonDisabled = useMemo(() => {
    if (
      (isFreshHyperliquidAccount &&
        depositAmount &&
        Number(depositAmount) < 1 &&
        selectedToken?.address === SOLANA_USDC_MINT) ||
      (networkV2 === NetworkV2.Lighter && Number(depositAmount) < 5)
    ) {
      return true;
    }
    return buttonDisabled;
  }, [
    isFreshHyperliquidAccount,
    depositAmount,
    selectedToken?.address,
    networkV2,
    buttonDisabled,
  ]);

  return {
    error,
    isLoading,
    txResult,
    showResult,
    selectedToken,
    selectedTokenInfo,
    tokenSelectionList,
    currentEditing,
    depositAmount,
    depositButtonDisabled,
    buttonText: depositButtonText,
    payBalance,
    form,
    handleChangeAmount,
    handleSwitchEditing,
    handleClickMax,
    handleDeposit,
    handleFinish,
    isFreshHyperliquidAccount,
  };
}
