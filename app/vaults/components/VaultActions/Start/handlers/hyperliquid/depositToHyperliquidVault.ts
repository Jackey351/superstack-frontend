import { hyperliquidService } from '@/services/hyperliquid';
import { VaultActionsToken } from '@/app/vaults/components/VaultActions/context/useTokenList';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import BigNumber from 'bignumber.js';

export async function depositToHyperliquidVault({
  selectedToken,
  selectedVaultAddress,
  amountInUSD,
  walletAddress,
}: {
  selectedToken: VaultActionsToken | null;
  selectedVaultAddress: string | null;
  amountInUSD: string;
  walletAddress: string | undefined | null;
}) {
  if (!walletAddress) {
    throw new Error('Wallet address is required');
  }
  if (selectedToken?.isHyperSpotUSDC) {
    await collectHyperliquidBalance({
      walletAddress,
      direction: 'toPerps',
      amount: amountInUSD,
    });
  }
  if (!selectedVaultAddress) {
    throw new Error('Selected vault address is required');
  }
  const hyperliquidResponse = await hyperliquidService.orders?.vaultTransfer(
    {
      vaultAddress: selectedVaultAddress as `0x${string}`,
      isDeposit: true,
      usd: BigNumber(amountInUSD).times(1000000).decimalPlaces(0).toNumber(),
    },
    {
      walletAddress,
    },
  );
  processHyperliquidError(hyperliquidResponse);
}
