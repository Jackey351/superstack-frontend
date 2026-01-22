import { PublicKey } from '@solana/web3.js';
import { useActiveWallet } from '@/context/wallet';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAccountTokenList } from '../use-account-token-list';
// import { useLocation, useSearchParams } from 'react-router';
import {
  HYPE_MINT,
  HYPERLIQUID_SPOT_USDC_MINT,
  HYPERLIQUID_USDC_MINT,
  SOLANA_MINT,
  isHyperliquidUSDC,
  isSolanaUSDC,
  isPerpsUSDC,
} from '@/constants';
import { Address, erc20Abi, formatUnits, isAddress } from 'viem';
import { sendSol } from './sendSol';
import { sendSolToken } from './sendSolToken';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
import type { BridgeNetwork } from '@/services/OrderService/hooks/bridge/useBridge';
import { sendHyperUSDCToEth } from './sendHyperUSDCToEth';
import { OrderType } from '@/services/OrderService/types';
import {
  useSelectedToken,
  useSelectNetworkType,
  NetworkType,
  useWithdrawStatus,
  WithdrawStatus,
  WithdrawToType,
  useBankWithdrawStatus,
  BankWithdrawStatus,
  useWithdrawValueAtom,
  useTimeout,
} from '@/components/WithdrawToModal/store';
import { useTranslations } from 'next-intl';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { formatBridgeErrorMessage } from '@/lib/utils';
import {
  useTradeCalculator,
  UseTradeCalculatorParams,
} from '@/services/OrderService/hooks/use-trade-calculator';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
  TradeCalculatorFormFieldValues,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { useButtonStatus } from './useButtonStatus';
import { unitSupportedTokenSymbols } from '../../routes/Send/tokenSupport';
import { hyperUnitWithdraw } from './hyperUnitWithdraw';
import { getMinWithdrawal } from '../../routes/Send/HyperunitTip';
import { sendHypercoreSpot } from './sendHypercoreSpot';
import { useCWI } from '@/hooks/use-cwi';
import { hyperEvmTransferService } from '@/services/hyperevm';
import { useGas } from '@/services/hyperevm/hooks/useGas';
// import { useGas as useArbitrumGas } from '@/services/evm/hooks/useGas';
import { getAccountIndex, lighterService } from '@/services/lighter';
import { recordLighterWithdrawActivity } from '@/api/activity';
// import useWithdrawWithDebridge from './useWithdrawWithDebridge';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { usePublicClient } from 'wagmi';
import { getEvmUsdcContractAddress } from '@/components/DepositModal/use-deposit/utils';
import { ChainType } from '@/components/DepositModal/store';
import { useQuery } from '@tanstack/react-query';
import { fetchHyperliquidWithdrawAllowance } from '@/api/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { formatNumber } from '@/components/DisplayNumber';
// import { Network, useWallet } from 'superstack-wallet-sdk';

let timeout: NodeJS.Timeout | undefined;

export function useSend(withdrawToType: WithdrawToType) {
  const { wallet } = useActiveWallet();
  const [address, setAddress] = useState('');
  const [addressType, setAddressType] = useState<NetworkType | undefined>(
    undefined,
  );
  const [networkType] = useSelectNetworkType();
  const [selectedToken, setSelectedToken] = useSelectedToken();
  const [withdrawValue, setWithdrawValue] = useWithdrawValueAtom();
  const [addressValid, setAddressValid] = useState<boolean | undefined>(
    undefined,
  );
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [txResult, setTxResult] = useState<{
    txId: string;
    chain: 'solana' | 'hyperliquid';
  } | null>(null);
  const [currentEditing, setCurrentEditing] = useState<'usd' | 'native'>(
    'native',
  );
  const [showResult, setShowResult] = useState(false);
  const { tokenList } = useAccountTokenList();
  // const [selectedTokenId, setSelectedTokenId] = useState<string>('');
  const { setWithdrawId, updateCWI } = useCWI();
  const t = useTranslations();
  const resetBankWithdrawStatusTimeoutRef = useRef<NodeJS.Timeout>(undefined);
  const [timeout2, setTimeout2] = useTimeout();
  const handleGas = useGas();
  // const handleArbitrumGas = useArbitrumGas();

  // const { buildQuoteAndSend } = useWithdrawWithDebridge();
  const publicClient = usePublicClient({ chainId: 42161 });
  const publicHyperEVMClient = usePublicClient({ chainId: 999 });

  const getBalance = useCallback(
    async (
      isHyperEVM?: boolean,
      address = wallet?.ethereumAddress as `0x${string}`,
    ) => {
      if (isHyperEVM ? !publicHyperEVMClient : !publicClient) {
        return;
      }
      const res = await (
        isHyperEVM ? publicHyperEVMClient : publicClient
      )!.readContract({
        address: getEvmUsdcContractAddress(
          isHyperEVM ? ChainType.HYPEREVM : ChainType.ARBITRUM,
        ) as Address,
        functionName: 'balanceOf',
        abi: erc20Abi,
        args: [address],
      });
      return formatUnits(res, 6);
    },
    [publicClient, publicHyperEVMClient, wallet?.ethereumAddress],
  );

  const watchBalance = useCallback(
    async (
      previousBalance?: string,
      isHyperEVM?: boolean,
      address?: Address,
    ) => {
      await new Promise((resolve) => {
        const interval = setInterval(async () => {
          const balance = await getBalance(isHyperEVM, address);
          if (previousBalance !== balance) {
            clearInterval(interval);
            resolve('');
          }
        }, 3000);
      });
    },
    [getBalance],
  );

  const networkDisplayNames = useMemo<Record<NetworkType, string>>(
    () => ({
      [NetworkType.BITCOIN]: 'Bitcoin',
      [NetworkType.SOLANA]: 'Solana',
      [NetworkType.HYPERLIQUID]: 'HyperCore',
      [NetworkType.HYPEREVM]: 'HyperEVM',
      [NetworkType.ETHEREUM]: 'Ethereum',
      [NetworkType.ARBITRUM]: 'Arbitrum',
      [NetworkType.BASE]: 'Base',
      [NetworkType.BSC]: 'BSC',
    }),
    [],
  );

  const evmBridgeTargets = useMemo<Partial<Record<NetworkType, BridgeNetwork>>>(
    () => ({
      [NetworkType.ETHEREUM]: 'eth_usdc',
      [NetworkType.ARBITRUM]: 'arb_usdc',
      [NetworkType.BASE]: 'base_usdc',
      [NetworkType.BSC]: 'bsc_usdc',
    }),
    [],
  );

  const [, setWithdrawStatus] = useWithdrawStatus();
  const [, setBankWithdrawStatus] = useBankWithdrawStatus();
  const accountIndex = getAccountIndex();
  // const [selectedToken, setSelectedToken] = useState<AccountToken | null>(null);
  const handleBridge = useBridge();
  // const { walletInfo } = useWallet();

  // const evmForward1Address = walletInfo?.wallets.find(
  //   (item) =>
  //     item.network === Network.Ethereum && item.wallet_set === 'Forward-1',
  // )?.address;

  const payBalance = useMemo(() => {
    return selectedToken?.withdrawable
      ? selectedToken?.withdrawable
      : (selectedToken?.displayAmount ?? '0');
  }, [selectedToken?.displayAmount, selectedToken?.withdrawable]);

  const form = useForm<TradeCalculatorFormFieldValues>({
    resolver: zodResolver(DEFAULT_TRADE_SCHEMA),
    defaultValues: DEFAULT_TRADE_VALUES,
  });
  const useTradeCalculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    return {
      tokenId: selectedToken?.symbol ?? '',
      source: 'Send',
      isOpenPosition: true,
      orderType: OrderType.MARKET,
      leverage: 1,
      payMarketPriceInUSD: selectedToken?.usdPrice?.toString() ?? '1',
      payMarketMarketCapInUSD: '1',
      form,
      payBalanceAmountInNative: payBalance ?? '0',
      receiveBalanceAmountInNative: '0',
      payDecimals: selectedToken?.decimals ?? 6,
      receiveMarketPriceInUSD: '1',
      receiveMarketMarketCapInUSD: '1',
      receiveDecimals: 9,
      customFormatter: {},
    };
  }, [
    form,
    payBalance,
    selectedToken?.decimals,
    selectedToken?.symbol,
    selectedToken?.usdPrice,
  ]);
  const calculator = useTradeCalculator(useTradeCalculatorParams);

  const { data: hyperliquidWithdrawAllowance } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-withdraw-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset:
          selectedToken?.universeName?.replace('@', '') ??
          (selectedToken?.symbol === 'USDC'
            ? selectedToken?.isHyperPerpsUSDC
              ? 'USDC'
              : '0'
            : ''),
        isSpot:
          selectedToken?.symbol === 'USDC'
            ? selectedToken?.isHyperPerpsUSDC
              ? false
              : true
            : true,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidWithdrawAllowance(params),
    enabled:
      wallet?.accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!(
        selectedToken?.universeName?.replace('@', '') ??
        (selectedToken?.symbol === 'USDC'
          ? selectedToken?.isHyperPerpsUSDC
            ? 'USDC'
            : '0'
          : '')
      ),
  });

  const { disabled: sendButtonDisabled, buttonText } = useButtonStatus({
    type: 'withdraw',
    selectedToken,
    form,
    defaultButtonText: t('Send'),
    loadingText: t('Sending_with_dots'),
    loading: isLoading,
    payBalanceAmount: payBalance,
    hyperliquidWithdrawAllowance: hyperliquidWithdrawAllowance?.allowance,
  });
  // const { handleDeposit } = useSolToHyperliquidUsdcExchange();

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
    },
    [currentEditing, calculator],
  );
  const handleSwitchEditing = useCallback(() => {
    setCurrentEditing((prev) => (prev === 'usd' ? 'native' : 'usd'));
  }, []);
  const handleFinish = useCallback(() => {
    setShowResult(false);
    setError('');
    setTxResult(null);
    // setAddress('');
    // setAddressValid(undefined);
    // setAddressType(undefined);
    form.reset();
    form.setValue(
      'core.pay.priceInUSD',
      selectedToken?.usdPrice?.toString() ?? '1',
    );
    form.setValue(
      'core.receive.priceInUSD',
      selectedToken?.usdPrice?.toString() ?? '1',
    ); // or can not deposit again;
    const timeout = setTimeout(() => {
      if (withdrawToType === WithdrawToType.CRYPTO) {
        setWithdrawStatus({
          status: WithdrawStatus.IDLE,
        });
      } else {
        setBankWithdrawStatus({
          status: BankWithdrawStatus.IDLE,
        });
      }
    }, 5000);
    setTimeout2(timeout);
  }, [
    form,
    selectedToken?.usdPrice,
    setBankWithdrawStatus,
    setWithdrawStatus,
    setTimeout2,
    withdrawToType,
  ]);

  const handleSend = useCallback(
    async (toAddress = address) => {
      if (
        !wallet?.solanaAddress ||
        !selectedToken ||
        !wallet.ethereumAddress ||
        !wallet?.walletAPI
      ) {
        return;
      }
      setIsLoading(true);
      setError('');
      const formValue = form.getValues();
      const value = JSON.parse(JSON.stringify(formValue));
      setWithdrawValue(value);

      try {
        // if (
        //   networkType !== NetworkType.SOLANA &&
        //   !isHyperliquidUSDC(selectedToken.address)
        // ) {
        //   throw new Error(t('Evm_withdrawal_limit'));
        // }
        if (timeout !== undefined) {
          clearTimeout(timeout);
          timeout = undefined;
        }
        if (timeout2 !== undefined) {
          clearTimeout(timeout2);
          setTimeout2(undefined);
        }
        let txId = '';
        let chain: 'solana' | 'hyperliquid' = 'hyperliquid';
        let finalReceivedAmount = value.core.pay.amountInNative;
        // setSelectedTokenId('');
        if (
          networkType !== NetworkType.HYPERLIQUID &&
          unitSupportedTokenSymbols.includes(selectedToken.symbol)
        ) {
          setWithdrawStatus({
            status: WithdrawStatus.WITHDRAWING,
            fromChainName: 'HyperCore',
          });
          txId = await hyperUnitWithdraw({
            mainAddressForSigner: wallet.ethereumMainAddress ?? '',
            isUnifiedMode: wallet.isMainUnifiedMode ?? false,
            toChain: networkType,
            toAddress,
            tokenSymbol: selectedToken.symbol,
            tokenAddress: selectedToken.address,
            payAmountInNative: value.core.pay.amountInNative,
          });
          chain = 'hyperliquid';
        } else {
          switch (networkType) {
            case NetworkType.SOLANA: {
              switch (selectedToken.address) {
                case SOLANA_MINT: {
                  setWithdrawStatus({
                    status: WithdrawStatus.WITHDRAWING,
                    currentStep: 1,
                    totalSteps: 1,
                    fromChainName: 'Solana',
                    toChainName: 'Solana',
                  });
                  txId = await sendSol({
                    wallet: wallet?.walletAPI,
                    fromAddress: wallet.solanaAddress,
                    toAddress,
                    payAmountInNativeDecimals:
                      value.core.pay.amountInNativeDecimals,
                  });
                  chain = 'solana';
                  break;
                }
                case HYPERLIQUID_USDC_MINT:
                case HYPERLIQUID_SPOT_USDC_MINT: {
                  if (selectedToken.isHyperSpotUSDC) {
                    console.log('2:', value.core.pay.amountInUSD);
                    await collectHyperliquidBalance({
                      walletAddress: wallet.ethereumAddress,
                      direction: 'toPerps',
                      amount: value.core.pay.amountInUSD,
                      mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                      isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                    });
                    // await new Promise((r) => {
                    //   setTimeout(() => {
                    //     r('');
                    //   }, 3000);
                    // });
                    console.log('collectHyperliquidBalance done');
                  }
                  if (withdrawToType === WithdrawToType.CRYPTO) {
                    setWithdrawStatus({
                      status: WithdrawStatus.BRIDGING,
                      fromChainName: 'HyperCore',
                      toChainName: 'Solana',
                    });
                  } else {
                    // setBankWithdrawStatus({
                    //   status: BankWithdrawStatus.BRIDGING,
                    //   fromChainName: 'HyperCore',
                    //   toChainName: 'Solana',
                    //   currentStep: 1,
                    //   totalSteps: 2,
                    // });
                  }
                  // await new Promise((r) => {
                  //   setTimeout(() => {
                  //     r('');
                  //   }, 5000);
                  // });
                  // throw new Error('1');
                  console.log('uiAmount', value.core.pay.amountInNative);
                  console.log('toAddress', toAddress);

                  const forwardAddress = (wallet?.forward1EthereumAddress ??
                    '') as Address;
                  const balance = await getBalance(false, forwardAddress);
                  const hyperliquidResponse =
                    await hyperliquidService.orders?.withdraw3(
                      {
                        destination: forwardAddress,
                        amount: value.core.pay.amountInNative,
                      },
                      {
                        mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                        isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                      },
                    );
                  processHyperliquidError(hyperliquidResponse);
                  await watchBalance(balance, false, forwardAddress);

                  // if (Number(value.core.pay.amountInNative) > 5500000) {
                  const res = await handleBridge({
                    uiAmount: String(Number(value.core.pay.amountInNative) - 1),
                    sourceAddress: wallet?.forward1EthereumAddress ?? '',
                    sourceNetwork: 'arb_usdc',
                    targetNetwork: 'solana_usdc',
                    targetAddress: toAddress,
                    bridge: 'debridge_withdraw',
                  });
                  chain = 'hyperliquid';
                  txId = res.transactionId;
                  finalReceivedAmount = res.receivable;

                  // } else {
                  //   await handleArbitrumGas();
                  //   const balance = await getBalance();
                  //   const hyperliquidResponse =
                  //     await hyperliquidService.orders?.withdraw3(
                  //       {
                  //         destination: wallet.ethereumAddress ?? '',
                  //         amount: value.core.pay.amountInNative,
                  //       },
                  //       {
                  //         walletAddress: wallet.ethereumAddress,
                  //       },
                  //     );
                  //   processHyperliquidError(hyperliquidResponse);
                  //   await watchBalance(balance);
                  //   const res = await buildQuoteAndSend({
                  //     toAddress,
                  //     amountInNativeDecimals: String(
                  //       Number(value.core.pay.amountInNativeDecimals) - 1000000,
                  //     ),
                  //     sourceChain: NetworkType.ARBITRUM,
                  //     targetChain: networkType,
                  //     selectedToken,
                  //   });
                  //   finalReceivedAmount = res?.amount;
                  //   chain = 'hyperliquid';
                  // }
                  break;
                }
                case HYPE_MINT: {
                  setWithdrawStatus({
                    status: WithdrawStatus.BRIDGING,
                    fromChainName: 'HyperCore',
                    toChainName: 'Solana',
                  });
                  await handleBridge({
                    uiAmount: value.core.pay.amountInNative,
                    sourceAddress: wallet.ethereumAddress,
                    sourceNetwork: 'hyperevm',
                    targetNetwork: 'solana',
                    targetAddress: toAddress,
                  });
                  chain = 'hyperliquid';
                  break;
                }
                default: {
                  if (withdrawToType === WithdrawToType.CRYPTO) {
                    setWithdrawStatus({
                      status: WithdrawStatus.WITHDRAWING,
                      fromChainName: 'Solana',
                    });
                  } else {
                    // setBankWithdrawStatus({
                    //   status: BankWithdrawStatus.WITHDRAWING,
                    //   fromChainName: 'Solana',
                    //   currentStep: 1,
                    //   totalSteps: 2,
                    // });
                  }

                  txId = await sendSolToken({
                    wallet: wallet?.walletAPI,
                    tokenMintAddress: selectedToken.address,
                    fromAddress: wallet.solanaAddress,
                    toAddress,
                    payAmountInNativeDecimals:
                      value.core.pay.amountInNativeDecimals,
                    decimals: selectedToken.decimals,
                  });
                  chain = 'solana';
                  break;
                }
              }
              break;
            }
            case NetworkType.HYPERLIQUID: {
              setWithdrawStatus({
                status: WithdrawStatus.WITHDRAWING,
                fromChainName: 'HyperCore',
              });
              if (selectedToken.isHyperPerpsUSDC) {
                txId = await sendHyperUSDCToEth({
                  mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                  isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                  toAddress: address,
                  payAmountInNative: value.core.pay.amountInNative,
                });
              }
              //  else if (selectedToken.isSolanaUSDC) {
              //   await handleBridge({
              //     uiAmount: value.core.pay.amountInNative,
              //     sourceAddress: wallet.solanaAddress,
              //     sourceNetwork: 'solana_usdc',
              //     targetNetwork: 'hypercore',
              //     targetAddress: toAddress,
              //   });
              // }
              else {
                txId = await sendHypercoreSpot({
                  mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                  isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                  toAddress: address,
                  payAmountInNative: value.core.pay.amountInNative,
                  token: selectedToken,
                });
              }
              //  else {
              //   throw new Error('Invalid token');
              // }
              chain = 'hyperliquid';
              break;
            }
            case NetworkType.ETHEREUM:
            case NetworkType.ARBITRUM:
            case NetworkType.BASE:
            case NetworkType.BSC: {
              const targetNetwork = evmBridgeTargets[networkType];
              if (
                !targetNetwork ||
                !(
                  isHyperliquidUSDC(selectedToken.address) ||
                  selectedToken.isLighterPerpsUSDC
                )
              ) {
                throw new Error(t('Evm_withdrawal_limit'));
              }
              if (selectedToken.isHyperSpotUSDC) {
                await collectHyperliquidBalance({
                  walletAddress: wallet.ethereumAddress,
                  direction: 'toPerps',
                  amount: value.core.pay.amountInUSD,
                  mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                  isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                });
              }
              setWithdrawStatus({
                status: WithdrawStatus.BRIDGING,
                fromChainName: selectedToken.isLighterPerpsUSDC
                  ? 'Lighter'
                  : 'HyperCore',
                toChainName: networkDisplayNames[networkType],
              });

              if (
                selectedToken.isLighterPerpsUSDC &&
                // networkType === NetworkType.ETHEREUM ||
                networkType === NetworkType.ARBITRUM
              ) {
                const nonce = await lighterService.nextNonce({
                  account_index: accountIndex,
                  api_key_index: 0,
                });
                const res = await wallet?.walletAPI?.lighterBuildTransaction({
                  type: 'Withdraw',
                  data: {
                    usdc_amount: Number(value.core.pay.amountInNative),
                    from_account_index: accountIndex,
                    api_key_index: 0,
                    expired_at: Date.now() + 10 * 60 * 1000,
                    nonce,
                    account_index: accountIndex,
                  },
                });
                txId = await lighterService.sendTx({
                  tx_type: res.tx_type,
                  tx_info: res.tx_info,
                });

                setWithdrawStatus({
                  status: WithdrawStatus.COMPLETED,
                  fromChainName: 'Lighter',
                  toChainName: networkDisplayNames[networkType],
                });

                recordLighterWithdrawActivity(accountIndex);
              } else {
                // if (Number(value.core.pay.amountInNative) > 5500000) {
                const forwardAddress = (
                  networkType !== NetworkType.ARBITRUM
                    ? (wallet?.forward1EthereumAddress ?? '')
                    : toAddress
                ) as Address;
                const balance = await getBalance(false, forwardAddress);
                const hyperliquidResponse =
                  await hyperliquidService.orders?.withdraw3?.(
                    {
                      destination:
                        networkType !== NetworkType.ARBITRUM
                          ? forwardAddress
                          : toAddress,
                      amount: value.core.pay.amountInNative,
                    },
                    {
                      mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                      isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                    },
                  );
                processHyperliquidError(hyperliquidResponse);
                await watchBalance(balance, false, forwardAddress);

                if (networkType !== NetworkType.ARBITRUM) {
                  const res = await handleBridge({
                    uiAmount: String(Number(value.core.pay.amountInNative) - 1),
                    sourceAddress: forwardAddress,
                    sourceNetwork: 'arb_usdc',
                    targetNetwork,
                    targetAddress: toAddress,
                    bridge:
                      // networkType === NetworkType.ARBITRUM
                      //   ? 'transfer'
                      //   :
                      'debridge_withdraw',
                  });

                  txId = res.transactionId;
                  finalReceivedAmount = res.receivable;
                  chain = 'hyperliquid';
                } else {
                  const amount = Number(value.core.pay.amountInNative) - 1;
                  finalReceivedAmount = amount.toLocaleString(undefined, {
                    useGrouping: false,
                    maximumFractionDigits: 20,
                  });
                }
                // } else {
                //   // const exchangeClient = new ExchangeClient({
                //   //   transport: new HttpTransport(),
                //   //   wallet: {
                //   //     address: wallet.ethereumAddress as Address,
                //   //     signTypedData: wallet.viemSignerAdapter().signTypedData,
                //   //   },
                //   // });
                //   if (networkType === NetworkType.ARBITRUM) {
                //     // await exchangeClient.withdraw3({
                //     //   destination: toAddress,
                //     //   amount: value.core.pay.amountInNative,
                //     // });
                //     const balance = await getBalance();
                //     const hyperliquidResponse =
                //       await hyperliquidService.orders?.withdraw3(
                //         {
                //           destination: toAddress,
                //           amount: value.core.pay.amountInNative,
                //         },
                //         {
                //           walletAddress: wallet.ethereumAddress,
                //         },
                //       );
                //     processHyperliquidError(hyperliquidResponse);
                //     await watchBalance(balance);
                //   } else {
                //     await handleArbitrumGas();
                //     const balance = await getBalance();
                //     const hyperliquidResponse =
                //       await hyperliquidService.orders?.withdraw3(
                //         {
                //           destination: wallet.ethereumAddress ?? '',
                //           amount: value.core.pay.amountInNative,
                //         },
                //         {
                //           walletAddress: wallet.ethereumAddress,
                //         },
                //       );
                //     processHyperliquidError(hyperliquidResponse);
                //     await watchBalance(balance);
                //     const res = await buildQuoteAndSend({
                //       toAddress,
                //       amountInNativeDecimals: String(
                //         Number(value.core.pay.amountInNativeDecimals) - 1000000,
                //       ),
                //       sourceChain: NetworkType.ARBITRUM,
                //       targetChain: networkType,
                //       selectedToken,
                //     });
                //     finalReceivedAmount = res?.amount;
                //   }
                // }
              }
              break;
            }
            case NetworkType.HYPEREVM: {
              setWithdrawStatus({
                status: WithdrawStatus.WITHDRAWING,
                fromChainName: 'HyperCore',
              });
              await handleGas();
              if (selectedToken.isHyperPerpsUSDC) {
                await collectHyperliquidBalance({
                  walletAddress: wallet.ethereumAddress!,
                  direction: 'toSpot',
                  amount: value.core.pay.amountInNative,
                  mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                  isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                });
              }
              const balance = await getBalance(true);
              await sendHypercoreSpot({
                mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                toAddress: selectedToken.systemAddress!,
                payAmountInNative: value.core.pay.amountInNative,
                token: {
                  ...selectedToken,
                  address:
                    selectedToken.tokenId ??
                    selectedToken.hypercoreAddress ??
                    '',
                },
              });
              await watchBalance(balance, true);
              txId = await hyperEvmTransferService.transfer(
                toAddress,
                value.core.pay.amountInNative,
                selectedToken.tokenAddress!,
                selectedToken.symbol,
              );
              chain = 'hyperliquid';
              break;
            }
            default: {
              throw new Error('Unsupported network');
            }
          }
        }

        setTxResult({ txId, chain });
        // setSelectedTokenId(selectedToken.id ?? '');
        if (withdrawToType === WithdrawToType.CRYPTO) {
          setWithdrawStatus({
            status: WithdrawStatus.COMPLETED,
            token: selectedToken.displaySymbol ?? selectedToken.symbol ?? '',
            amount: finalReceivedAmount,
          });
        } else {
          setBankWithdrawStatus({
            status: BankWithdrawStatus.COMPLETED,
            token: selectedToken.displaySymbol ?? selectedToken.symbol ?? '',
            amount: value.core.pay.amountInNative,
          });
          // setBankWithdrawStatus({
          //   status: BankWithdrawStatus.WITHDRAWING,
          //   currentStep: 2,
          //   totalSteps: 2,
          // });
        }
        handleFinish();
      } catch (error) {
        const errorMessage = formatBridgeErrorMessage(error);
        console.error(error);
        setError(errorMessage);
        if (withdrawToType === WithdrawToType.CRYPTO) {
          setWithdrawStatus({
            status: WithdrawStatus.ERROR,
            ...(((error as unknown as Error).cause as string) ===
              'showErrorMessage' && {
              message: errorMessage,
            }),
          });
          timeout = setTimeout(() => {
            setWithdrawStatus({
              status: WithdrawStatus.IDLE,
            });
          }, 5000);
        } else {
          setWithdrawId(undefined);
          updateCWI({ withdraw_id: '' });
          setBankWithdrawStatus({
            status: BankWithdrawStatus.ERROR,
          });
          resetBankWithdrawStatusTimeoutRef.current = setTimeout(() => {
            setBankWithdrawStatus({
              status: BankWithdrawStatus.IDLE,
            });
            setError('');
          }, 5000);
        }
        // if (
        //   withdrawToType === WithdrawToType.CRYPTO ||
        //   process.env.NEXT_PUBLIC_BRIDGE_ENV !== 'sandbox'
        // ) {
        //   setError(errorMessage);
        // } else if (process.env.NEXT_PUBLIC_BRIDGE_ENV === 'sandbox') {
        //   await new Promise((resolve) => {
        //     setTimeout(() => {
        //       resolve('');
        //     }, 3000);
        //   });
        // }
      } finally {
        setIsLoading(false);
      }
    },
    [
      address,
      wallet?.solanaAddress,
      wallet?.ethereumAddress,
      wallet?.walletAPI,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
      wallet?.forward1EthereumAddress,
      selectedToken,
      form,
      setWithdrawValue,
      timeout2,
      networkType,
      withdrawToType,
      handleFinish,
      setTimeout2,
      setWithdrawStatus,
      handleBridge,
      evmBridgeTargets,
      networkDisplayNames,
      t,
      accountIndex,
      handleGas,
      getBalance,
      watchBalance,
      setBankWithdrawStatus,
      setWithdrawId,
      updateCWI,
    ],
  );

  const handleClickMax = useCallback(() => {
    handleChangeAmount(
      formatNumber({
        amount: hyperliquidWithdrawAllowance?.allowance
          ? Math.min(
              hyperliquidWithdrawAllowance?.allowance,
              Number(
                selectedToken?.withdrawable
                  ? selectedToken?.withdrawable
                  : currentEditing === 'usd'
                    ? (selectedToken?.amountUSD ?? '0')
                    : (selectedToken?.displayAmount ?? '0'),
              ),
            )
          : Number(
              selectedToken?.withdrawable
                ? selectedToken?.withdrawable
                : currentEditing === 'usd'
                  ? (selectedToken?.amountUSD ?? '0')
                  : (selectedToken?.displayAmount ?? '0'),
            ),
        decimalsCount: 2,
        thousandSeparated: true,
      }),
    );
  }, [
    currentEditing,
    handleChangeAmount,
    hyperliquidWithdrawAllowance?.allowance,
    selectedToken?.amountUSD,
    selectedToken?.displayAmount,
    selectedToken?.withdrawable,
  ]);

  useEffect(() => {
    form.setValue(
      'core.pay.priceInUSD',
      selectedToken?.usdPrice?.toString() ?? '1',
    );
  }, [form, selectedToken?.usdPrice]);
  useEffect(() => {
    if (address) {
      try {
        if (addressType === NetworkType.SOLANA) {
          const key = new PublicKey(address);
          setAddressValid(PublicKey.isOnCurve(key.toBytes()));
        } else {
          setAddressValid(isAddress(address));
        }
      } catch {
        setAddressValid(false);
      }
    } else {
      setAddressValid(false);
    }
  }, [address, addressType]);

  useEffect(() => {
    setAddressType(networkType);
  }, [networkType]);

  useEffect(() => {
    if (tokenList.length > 0 && !selectedToken) {
      if (withdrawToType === WithdrawToType.FIAT) {
        setSelectedToken(
          tokenList.find((token) => isPerpsUSDC(token.address)) ?? tokenList[3],
        );
      } else {
        // Avoid selecting a token that doesn't match the selected chain
        // setSelectedToken(tokenList[0]);
      }
    } else if (tokenList.length > 0 && selectedToken) {
      const token = tokenList.find((t) => t.id === selectedToken.id); // update selected token display amount
      if (token && token.displayAmount !== selectedToken?.displayAmount) {
        setSelectedToken(token);
      }
    }
  }, [tokenList, selectedToken, setSelectedToken, withdrawToType]);

  useEffect(() => {
    if (withdrawToType === WithdrawToType.COINBASE) {
      setSelectedToken(
        tokenList.find((token) => isSolanaUSDC(token.address)) ?? tokenList[3],
      );
    }
  }, [setSelectedToken, tokenList, withdrawToType]);

  const isUnitSupportedToken = useMemo(() => {
    return (
      networkType !== NetworkType.HYPERLIQUID &&
      unitSupportedTokenSymbols.includes(selectedToken?.symbol ?? '')
    );
  }, [networkType, selectedToken?.symbol]);

  const amount = form.watch('core.pay.amountInNative');
  const belowHyperunitMinWithdrawalError = useMemo(() => {
    if (networkType === NetworkType.HYPERLIQUID) {
      return '';
    }
    const minWithdrawalAmount = getMinWithdrawal(
      selectedToken?.symbol ?? '',
    )?.minWithdrawalAmount;
    if (minWithdrawalAmount && Number(amount) < minWithdrawalAmount) {
      return `Minimum ${minWithdrawalAmount} required`;
    }
    return '';
  }, [networkType, selectedToken?.symbol, amount]);

  return {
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
    setShowResult,
    handleFinish,
    selectedToken,
    currentEditing,
    handleSwitchEditing,
    isUnitSupportedToken,
    addressValid,
    sendButtonDisabled: Boolean(
      sendButtonDisabled || !addressValid || belowHyperunitMinWithdrawalError,
    ),
    sendButtonDisabledStatus: sendButtonDisabled,
    buttonText: belowHyperunitMinWithdrawalError || buttonText,
    addressType,
    form,
    resetBankWithdrawStatusTimeoutRef,
    hyperliquidWithdrawAllowance: hyperliquidWithdrawAllowance?.allowance,
  };
}
