import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
import BigNumber from 'bignumber.js';

export async function withdrawFromHyperliquidVault({
  selectedVaultAddress,
  amountInUSD,
}: {
  selectedVaultAddress: string | null;
  amountInUSD: string;
}) {
  if (!selectedVaultAddress) {
    throw new Error('Selected vault address is required');
  }
  const hyperliquidResponse =
    await hyperliquidService.exchangeClient?.vaultTransfer({
      vaultAddress: selectedVaultAddress as `0x${string}`,
      isDeposit: false,
      usd: BigNumber(amountInUSD).times(1000000).decimalPlaces(0).toNumber(),
    });
  processHyperliquidError(hyperliquidResponse);
}
