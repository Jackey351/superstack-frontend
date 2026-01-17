import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
import BigNumber from 'bignumber.js';

export async function withdrawFromHyperliquidVault({
  selectedVaultAddress,
  amountInUSD,
  mainAddressForSigner,
  isUnifiedMode,
}: {
  selectedVaultAddress: string | null;
  amountInUSD: string;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
}) {
  if (!selectedVaultAddress) {
    throw new Error('Selected vault address is required');
  }
  const hyperliquidResponse = await hyperliquidService.orders?.vaultTransfer(
    {
      vaultAddress: selectedVaultAddress as `0x${string}`,
      isDeposit: false,
      usd: BigNumber(amountInUSD).times(1000000).decimalPlaces(0).toNumber(),
    },
    {
      mainAddressForSigner,
      isUnifiedMode,
    },
  );
  processHyperliquidError(hyperliquidResponse);
}
