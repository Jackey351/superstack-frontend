import {
  hyperunitEstimateFee,
  hyperunitGenerateAddress,
} from '@/api/hyperunit';
import { NetworkType } from '@/components/WithdrawToModal/store';
import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import { getUnitTokenAssetId } from '../../routes/Send/tokenSupport';

export async function hyperUnitWithdraw({
  toChain,
  toAddress,
  tokenSymbol,
  tokenAddress,
  tokenAsset,
  payAmountInNative,
  walletAddress,
}: {
  toChain: NetworkType;
  toAddress: string;
  tokenSymbol: string;
  tokenAddress: string;
  tokenAsset: string;
  payAmountInNative: string;
  walletAddress: string;
}) {
  try {
    const assetId = getUnitTokenAssetId(tokenSymbol);
    if (!assetId) {
      throw new Error('Invalid asset');
    }

    const { useFallback } = await hyperunitEstimateFee();

    const genAddress = await hyperunitGenerateAddress(
      {
        srcChain: 'hyperliquid',
        dstChain: toChain,
        asset: assetId,
        dstAddr: toAddress,
      },
      {
        useFallback,
      },
    );

    if (!genAddress?.address) {
      throw new Error('Invalid address');
    }

    const res = await hyperliquidService.orders?.spotSend(
      {
        asset: tokenAsset,
        amount: payAmountInNative,
        destination: genAddress.address as Hex,
        token: `${tokenSymbol}:${tokenAddress as Hex}`,
      },
      {
        walletAddress: walletAddress,
      },
    );

    if (res?.status === 'ok') {
      return '';
    }
    throw new Error(
      typeof res?.response === 'string'
        ? res.response
        : typeof (res?.response as unknown as { data: string })?.data ===
            'string'
          ? (res?.response as unknown as { data: string })?.data
          : 'Send Failed',
    );
  } catch (error) {
    let errorMessage = '';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else {
      errorMessage = String(error);
    }
    errorMessage =
      errorMessage.length > 300
        ? errorMessage.slice(0, 300) + '...'
        : errorMessage;
    console.error(error);
    throw new Error(errorMessage);
  }
}
