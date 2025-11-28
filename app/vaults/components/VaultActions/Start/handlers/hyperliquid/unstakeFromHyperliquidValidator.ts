import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
import BigNumber from 'bignumber.js';

export async function unstakeFromHyperliquidValidator({
  selectedValidatorAddress,
  amountInNativeDecimals,
}: {
  selectedValidatorAddress: string | null;
  amountInNativeDecimals: string;
}) {
  if (!selectedValidatorAddress) {
    throw new Error('Selected validator address is required');
  }
  const wei = BigNumber(amountInNativeDecimals).toNumber();
  const hyperliquidResponse =
    await hyperliquidService.exchangeClient?.tokenDelegate({
      isUndelegate: true,
      validator: selectedValidatorAddress as `0x${string}`,
      wei,
    });
  processHyperliquidError(hyperliquidResponse);
}
