import { useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import {
  BridgeNetwork,
  useBridge,
} from '@/services/OrderService/hooks/bridge/useBridge';
import { SwapStatus, useSwapStatus } from '../store';
import { TransferableToken } from './useTokenList';
import { TokenChain } from '@/services/OrderService/types';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { swapSchema } from './schema';
import { z } from 'zod';

type ChainFamily = 'hyper' | 'lighter';

interface HyperInternalSendParams {
  fromAddress: string;
  fromParentAddress: string;
  toAddress: string;
  fromChain: TokenChain;
  toChain: TokenChain;
  amountInNative: string;
  token: TransferableToken;
}

const mapChainToFamily = (chain: TokenChain): ChainFamily => {
  switch (chain) {
    case TokenChain.HyperPerps:
    case TokenChain.HyperCore:
      return 'hyper';
    case TokenChain.LighterPerps:
      return 'lighter';
    default:
      throw new Error('Invalid chain');
  }
};

const mapChainToBridgeNetwork = (chain: TokenChain): BridgeNetwork => {
  switch (chain) {
    case TokenChain.LighterPerps:
      return 'lighter_usdc';
    case TokenChain.HyperPerps:
    case TokenChain.HyperCore:
      return 'hypercore';
    default:
      throw new Error('Invalid chain');
  }
};

export function useSwap({
  form,
  selectedToken,
  sourceChain,
  targetChain,
  selectedFromAccountAddress,
  selectedToAccountAddress,
  selectedFromParentAccountAddress,
  selectedToParentAccountAddress,
  selectedTargetAccountName,
  disabled,
  setIsLoading,
}: {
  form: UseFormReturn<z.infer<typeof swapSchema>>;
  selectedToken: TransferableToken | null;
  sourceChain: TokenChain;
  targetChain: TokenChain;
  selectedFromAccountAddress: string | undefined;
  selectedToAccountAddress: string | undefined;
  selectedFromParentAccountAddress: string | undefined;
  selectedToParentAccountAddress: string | undefined;
  selectedTargetAccountName: string;
  disabled: boolean;
  setIsLoading: (isLoading: boolean) => void;
}) {
  const [, setSwapStatus] = useSwapStatus();
  const handleBridge = useBridge();

  const sendWithinHyper = useCallback(
    async ({
      fromAddress,
      fromParentAddress,
      toAddress,
      fromChain,
      toChain,
      amountInNative,
      token,
    }: HyperInternalSendParams) => {
      const res = await hyperliquidService.orders?.sendAsset(
        {
          asset: token.assetIdForQueryAllowance,
          destination: toAddress,
          sourceDex: fromChain === TokenChain.HyperCore ? 'spot' : '',
          destinationDex: toChain === TokenChain.HyperCore ? 'spot' : '',
          token: token.hyperliquidSystemAddress,
          amount: amountInNative,
          fromSubAccount:
            fromParentAddress === fromAddress ? undefined : fromAddress,
        },
        {
          walletAddress: fromParentAddress,
        },
      );
      processHyperliquidError(res);
    },
    [],
  );

  const handleSwap = useCallback(async () => {
    if (
      disabled ||
      !selectedToken ||
      !selectedFromAccountAddress ||
      !selectedToAccountAddress ||
      !sourceChain ||
      !targetChain
    ) {
      return;
    }
    const amountInNative = form.getValues('core.pay.amountInNative');
    if (!amountInNative) {
      return;
    }
    const fromFamily = mapChainToFamily(sourceChain);
    const toFamily = mapChainToFamily(targetChain);
    const fromParentAddress =
      selectedFromParentAccountAddress ?? selectedFromAccountAddress;
    const toParentAddress =
      selectedToParentAccountAddress ?? selectedToAccountAddress;

    setIsLoading(true);
    try {
      setSwapStatus({
        status: SwapStatus.SWAPPING,
        receiveToken: selectedToken.name,
        payToken: selectedToken.name,
        amount: amountInNative,
      });

      if (fromFamily === 'hyper' && toFamily === 'hyper') {
        await sendWithinHyper({
          fromAddress: selectedFromAccountAddress,
          fromParentAddress: fromParentAddress,
          toAddress: selectedToAccountAddress,
          fromChain: sourceChain,
          toChain: targetChain,
          amountInNative,
          token: selectedToken,
        });
      } else if (fromFamily === 'lighter' && toFamily === 'hyper') {
        const bridgeRes = await handleBridge({
          uiAmount: amountInNative,
          sourceAddress: selectedFromAccountAddress,
          sourceNetwork: mapChainToBridgeNetwork(sourceChain),
          targetNetwork: mapChainToBridgeNetwork(targetChain),
          targetAddress: toParentAddress,
        });
        await sendWithinHyper({
          fromAddress: toParentAddress,
          fromParentAddress: toParentAddress,
          toAddress: selectedToAccountAddress,
          fromChain: TokenChain.HyperCore,
          toChain: targetChain,
          amountInNative: bridgeRes.paid,
          token: selectedToken,
        });
      } else if (fromFamily === 'hyper' && toFamily === 'lighter') {
        await sendWithinHyper({
          fromAddress: selectedFromAccountAddress,
          fromParentAddress: fromParentAddress,
          toAddress: fromParentAddress,
          fromChain: sourceChain,
          toChain: TokenChain.HyperCore,
          amountInNative,
          token: selectedToken,
        });
        await handleBridge({
          uiAmount: amountInNative,
          sourceAddress: fromParentAddress,
          sourceNetwork: mapChainToBridgeNetwork(sourceChain),
          targetNetwork: mapChainToBridgeNetwork(targetChain),
          targetAddress: toParentAddress,
        });
      } else {
        throw new Error('unsupported chain combination');
      }
      setSwapStatus({
        status: SwapStatus.COMPLETED,
        amount: amountInNative,
        payToken: selectedToken.name,
        receiveToken: selectedToken.name,
        targetAccountName: selectedTargetAccountName,
      });
      form.setValue('core.pay.amountInNative', '');
      form.setValue('core.pay.amountInUSD', '');
      form.setValue('core.receive.amountInNative', '');
      form.setValue('core.receive.amountInUSD', '');
      dispatchEvent(new CustomEvent('swap:completed'));
    } catch (error) {
      setSwapStatus({
        status: SwapStatus.ERROR,
        message: (error as Error).message ?? 'Unknown error',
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
    selectedFromAccountAddress,
    selectedFromParentAccountAddress,
    selectedToAccountAddress,
    selectedToParentAccountAddress,
    selectedTargetAccountName,
    selectedToken,
    sendWithinHyper,
    sourceChain,
    setIsLoading,
    setSwapStatus,
    targetChain,
  ]);

  const handleFinish = useCallback(() => {
    setSwapStatus({
      status: SwapStatus.IDLE,
      message: '',
      amount: '',
      payToken: '',
      receiveToken: '',
    });
  }, [setSwapStatus]);

  return {
    handleSwap,
    handleFinish,
  };
}
