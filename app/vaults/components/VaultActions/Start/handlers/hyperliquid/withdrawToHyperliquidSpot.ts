import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
import BigNumber from 'bignumber.js';

export async function withdrawToHyperliquidSpot({
  amountInNativeDecimals,
  mainAddressForSigner,
  isUnifiedMode,
}: {
  amountInNativeDecimals: string;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
}) {
  const hyperliquidResponse = await hyperliquidService.orders?.cWithdraw(
    {
      wei: BigNumber(amountInNativeDecimals).toNumber(),
    },
    {
      mainAddressForSigner,
      isUnifiedMode,
    },
  );
  processHyperliquidError(hyperliquidResponse);
}
