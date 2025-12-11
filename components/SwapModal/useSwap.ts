import { useCallback, useState } from 'react';
import { AccountToken } from '../ActiveWallet/context/useAccountTokenList';
import { UseFormReturn } from 'react-hook-form';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
import { useActiveWallet as useSuperstackActiveWallet } from 'superstack-wallet-sdk';
// import { makeJupiterMarketOrder } from '@/services/OrderService/hooks/order/makeJupiterMarketOrder';
// import { useSettings } from '@/hooks/use-settings';
import BigNumber from 'bignumber.js';
import { checkSolanaGas } from '@/lib/solanaGas';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
// import { useBaseTokenList } from '@/services/OrderService/hooks/useToken/baseToken';
// import {
//   TokenChain,
//   TradeIntent,
//   TradeSide,
// } from '@/services/OrderService/types';
import { SwapStatus, useSwapStatus } from './store';
import { useActiveWallet } from '@/context/wallet';
import { ChainType } from '../DepositModal/store';

export function useSwap({
  form,
  selectedPayToken,
  // selectedReceiveToken,
  targetChain,
  disabled,
  setIsLoading,
}: {
  form: UseFormReturn<TradeCalculatorFormFieldValues>;
  selectedPayToken: AccountToken | null;
  // selectedReceiveToken: AccountToken | null;
  targetChain: ChainType;
  disabled: boolean;
  setIsLoading: (isLoading: boolean) => void;
}) {
  const [, setSwapStatus] = useSwapStatus();
  // const baseTokenList = useBaseTokenList(
  //   {
  //     symbol: '',
  //     chain: TokenChain.Solana,
  //   },
  //   TradeSide.Long,
  // );
  // const { spotSettings } = useSettings();
  // const currentPreset = spotSettings?.[spotSettings.currentPreset]?.fields?.Buy;
  const { wallet: superstackWallet } = useSuperstackActiveWallet();
  const { wallet } = useActiveWallet();
  const [txResult, setTxResult] = useState({
    txId: '',
    chain: 'solana',
  });
  const [showResult, setShowResult] = useState(false);
  const [txError, setTxError] = useState<string | undefined>();

  const handleBridge = useBridge();

  const handleSwap = useCallback(async () => {
    if (
      disabled ||
      !superstackWallet?.solanaAddress ||
      !superstackWallet?.ethereumAddress ||
      !selectedPayToken ||
      !targetChain
      // !selectedReceiveToken
    ) {
      return;
    }
    setShowResult(true);
    setIsLoading(true);
    setTxError(undefined);

    try {
      const values = form.getValues();
      let payAmountInNativeDecimals = values.core.pay.amountInNativeDecimals;
      let payAmountInNative = values.core.pay.amountInNative;

      if (selectedPayToken.isSOL) {
        const {
          actualSendableAmountInNativeDecimals,
          actualSendableAmountInNative,
        } = await checkSolanaGas({
          wallet: superstackWallet,
          payAmountInNativeDecimals,
          transactionType: 'contract_call',
        });

        payAmountInNativeDecimals = actualSendableAmountInNativeDecimals;
        payAmountInNative = actualSendableAmountInNative;
      }
      const receiveToken =
        targetChain === ChainType.HYPERCORE
          ? 'USDC (Perps)'
          : targetChain === ChainType.HYPERCORE_SPOT
            ? 'USDC (Crypto)'
            : 'USDC (Lighter)';

      setSwapStatus({
        status: SwapStatus.SWAPPING,
        receiveToken,
        // receiveToken: selectedReceiveToken.name,
      });
      // if (
      //   (selectedPayToken.isSolanaUSDC && selectedReceiveToken.isSOL) ||
      //   (selectedPayToken.isSOL && selectedReceiveToken.isSolanaUSDC)
      // ) {
      //   await makeJupiterMarketOrder({
      //     payToken: baseTokenList.find((token) => {
      //       return selectedPayToken.isSolanaUSDC
      //         ? token.isSolanaUSDC
      //         : token.isSOL;
      //     })!,
      //     receiveToken: baseTokenList.find((token) => {
      //       return selectedReceiveToken.isSolanaUSDC
      //         ? token.isSolanaUSDC
      //         : token.isSOL;
      //     })!,
      //     values: {
      //       payAmountInNative,
      //     },
      //     tradeAction: {
      //       intent: TradeIntent.Open,
      //       side: TradeSide.Long,
      //     },
      //     wallet: superstackWallet,
      //     dynamicSlippage: false,
      //     slippagePercent: Number(currentPreset.spotSlippage),
      //     priority: currentPreset.priority,
      //   });
      // } else
      if (
        (selectedPayToken.isHyperPerpsUSDC &&
          // selectedReceiveToken.isHyperSpotUSDC
          targetChain === ChainType.HYPERCORE_SPOT) ||
        (selectedPayToken.isHyperSpotUSDC &&
          // selectedReceiveToken.isHyperPerpsUSDC
          targetChain === ChainType.HYPERCORE)
      ) {
        if (!wallet?.ethereumMainAddress) {
          throw new Error('Wallet address is required');
        }
        await collectHyperliquidBalance({
          walletAddress: wallet?.ethereumAddress,
          direction: selectedPayToken.isHyperPerpsUSDC ? 'toSpot' : 'toPerps',
          amount: payAmountInNative,
          // subAccountAddress: wallet?.isHyperliquidSubAccountEthereumAddress
          //   ? wallet.ethereumAddress
          //   : undefined,
        });
      } else if (
        (selectedPayToken.isHyperPerpsUSDC &&
          // selectedReceiveToken.isLighterPerpsUSDC
          targetChain === ChainType.LIGHTER) ||
        (selectedPayToken.isLighterPerpsUSDC &&
          // selectedReceiveToken.isHyperPerpsUSDC
          targetChain === ChainType.HYPERCORE) ||
        (selectedPayToken.isHyperSpotUSDC &&
          // selectedReceiveToken.isLighterPerpsUSDC
          targetChain === ChainType.LIGHTER) ||
        (selectedPayToken.isLighterPerpsUSDC &&
          // selectedReceiveToken.isHyperSpotUSDC
          targetChain === ChainType.HYPERCORE_SPOT)
      ) {
        console.log(2);
        if (!wallet?.ethereumMainAddress) {
          throw new Error('Wallet address is required');
        }
        if (selectedPayToken.isHyperSpotUSDC) {
          await collectHyperliquidBalance({
            walletAddress: wallet?.ethereumAddress,
            direction: 'toPerps',
            amount: payAmountInNative,
            // subAccountAddress: wallet?.isHyperliquidSubAccountEthereumAddress
            //   ? wallet.ethereumAddress
            //   : undefined,
          });
        }

        const getSourceNetwork = (token: AccountToken) => {
          switch (true) {
            case token.isHyperPerpsUSDC:
              return 'hypercore';
            case token.isHyperSpotUSDC:
              return 'hypercore';
            case token.isLighterPerpsUSDC:
              return 'lighter_usdc';
            default:
              throw new Error('Invalid token');
          }
        };

        const getTargetNetwork = (targetChain: ChainType) => {
          switch (targetChain) {
            case ChainType.HYPERCORE:
            case ChainType.HYPERCORE_SPOT:
              return 'hypercore';
            case ChainType.LIGHTER:
              return 'lighter_usdc';
            default:
              throw new Error('Invalid chain');
          }
        };

        const res = await handleBridge({
          uiAmount: payAmountInNative,
          sourceAddress: superstackWallet.ethereumAddress,
          sourceNetwork: getSourceNetwork(selectedPayToken),
          targetNetwork: getTargetNetwork(targetChain),
          targetAddress: superstackWallet.ethereumAddress,
        });

        if (
          // selectedReceiveToken.isHyperSpotUSDC
          targetChain === ChainType.HYPERCORE_SPOT
        ) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          await collectHyperliquidBalance({
            walletAddress: superstackWallet.ethereumAddress,
            direction: 'toSpot',
            amount: BigNumber(res.paid)
              .decimalPlaces(2, BigNumber.ROUND_DOWN)
              .toString(),
          });
        }
      } else {
        if (selectedPayToken.isHyperSpotUSDC) {
          if (!wallet?.ethereumMainAddress) {
            throw new Error('Wallet address is required');
          }
          await collectHyperliquidBalance({
            walletAddress: wallet?.ethereumMainAddress,
            direction: 'toPerps',
            amount: values.core.pay.amountInUSD,
          });
        }
        // const getNetwork = (token: AccountToken) => {
        //   switch (true) {
        //     case token.isHyperPerpsUSDC:
        //       return 'hypercore';
        //     case token.isHyperSpotUSDC:
        //       return 'hypercore';
        //     case token.isSOL:
        //       return 'solana';
        //     case token.isSolanaUSDC:
        //       return 'solana_usdc';
        //     case token.isHYPE:
        //       return 'hyperevm';
        //     default:
        //       throw new Error('Invalid token');
        //   }
        // };
        // const res = await handleBridge({
        //   uiAmount: payAmountInNative,
        //   sourceAddress:
        //     selectedPayToken.isSOL || selectedPayToken.isSolanaUSDC
        //       ? superstackWallet.solanaAddress
        //       : superstackWallet.ethereumAddress,
        //   sourceNetwork: getNetwork(selectedPayToken),
        //   targetNetwork: getNetwork(selectedReceiveToken),
        //   targetAddress:
        //     selectedReceiveToken.isSOL || selectedReceiveToken.isSolanaUSDC
        //       ? superstackWallet.solanaAddress
        //       : superstackWallet.ethereumAddress,
        // });
        // if (selectedReceiveToken.isHyperSpotUSDC) {
        //   await new Promise((resolve) => setTimeout(resolve, 1000));
        //   await collectHyperliquidBalance({
        //     walletAddress: superstackWallet.ethereumAddress,
        //     direction: 'toSpot',
        //     amount: BigNumber(res.paid)
        //       .decimalPlaces(2, BigNumber.ROUND_DOWN)
        //       .toString(),
        //   });
        // }
      }
      dispatchEvent(new Event('refetch-sol-token-accounts'));
      setSwapStatus({
        status: SwapStatus.COMPLETED,
        amount: payAmountInNative,
        payToken: selectedPayToken.name,
        // receiveToken: selectedReceiveToken.name,
        receiveToken,
      });
      form.setValue('core.pay.amountInNative', '');
      form.setValue('core.pay.amountInUSD', '');
      form.setValue('core.receive.amountInNative', '');
      form.setValue('core.receive.amountInUSD', '');
    } catch (error) {
      setTxError((error as Error).message ?? 'Unknown error');
      setSwapStatus({
        status: SwapStatus.ERROR,
      });
      console.error(error);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setSwapStatus({
          status: SwapStatus.IDLE,
        });
      }, 5000);
    }
  }, [
    disabled,
    form,
    handleBridge,
    selectedPayToken,
    setIsLoading,
    setSwapStatus,
    superstackWallet,
    targetChain,
    wallet?.ethereumAddress,
    wallet?.ethereumMainAddress,
  ]);

  const handleFinish = useCallback(() => {
    setShowResult(false);
    setTxError(undefined);
    setTxResult({
      txId: '',
      chain: 'solana',
    });
  }, []);

  return {
    txError,
    txResult,
    showResult,
    handleSwap,
    handleFinish,
  };
}
