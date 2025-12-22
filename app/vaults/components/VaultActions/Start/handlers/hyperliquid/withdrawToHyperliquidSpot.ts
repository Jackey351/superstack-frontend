import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
import BigNumber from 'bignumber.js';

export async function withdrawToHyperliquidSpot({
  amountInNativeDecimals,
  walletAddress,
}: {
  amountInNativeDecimals: string;
  walletAddress: string;
}) {
  const hyperliquidResponse = await hyperliquidService.orders?.cWithdraw(
    {
      wei: BigNumber(amountInNativeDecimals).toNumber(),
    },
    {
      walletAddress,
    },
  );
  processHyperliquidError(hyperliquidResponse);
}
