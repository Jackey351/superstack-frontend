import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
import { DelegatorSummaryResponse } from '@nktkas/hyperliquid';
import BigNumber from 'bignumber.js';

export async function stakeToHyperliquidValidator({
  selectedValidatorAddress,
  amountInNativeDecimals,
  delegatorSummary,
  hypeWeiDecimals,
}: {
  selectedValidatorAddress: string | null;
  amountInNativeDecimals: string;
  delegatorSummary: {
    data: DelegatorSummaryResponse;
  };
  hypeWeiDecimals: number;
}) {
  if (!selectedValidatorAddress) {
    throw new Error('Selected validator address is required');
  }
  const wei = BigNumber(amountInNativeDecimals).toNumber();
  const undelegated = BigNumber(delegatorSummary.data.undelegated)
    .times(10 ** hypeWeiDecimals)
    .toNumber();
  const needToDeposit = BigNumber(wei)
    .minus(undelegated)
    .decimalPlaces(0, BigNumber.ROUND_UP)
    .toNumber();
  if (needToDeposit > 0) {
    const hyperliquidResponse =
      await hyperliquidService.exchangeClient?.cDeposit({
        wei: needToDeposit,
      });
    processHyperliquidError(hyperliquidResponse);
  }

  const hyperliquidResponse =
    await hyperliquidService.exchangeClient?.tokenDelegate({
      isUndelegate: false,
      validator: selectedValidatorAddress as `0x${string}`,
      wei,
    });
  processHyperliquidError(hyperliquidResponse);
}
