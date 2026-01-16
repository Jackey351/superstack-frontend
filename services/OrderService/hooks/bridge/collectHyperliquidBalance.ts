import { HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS } from '@/constants';
import { hyperliquidService } from '@/services/hyperliquid';

export async function collectHyperliquidBalance({
  walletAddress,
  direction,
  amount,
  subAccountAddress,
}: {
  walletAddress: string;
  direction: 'toPerps' | 'toSpot';
  amount: string;
  subAccountAddress?: string;
}) {
  if (direction === 'toPerps') {
    return hyperliquidService.orders?.sendAsset(
      {
        asset: '0',
        destination: walletAddress,
        sourceDex: 'spot',
        destinationDex: '',
        token: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
        amount,
        fromSubAccount: subAccountAddress,
      },
      {
        walletAddress,
      },
    );
  } else {
    return hyperliquidService.orders?.sendAsset(
      {
        asset: 'USDC',
        destination: walletAddress,
        sourceDex: '',
        destinationDex: 'spot',
        token: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
        amount,
        fromSubAccount: subAccountAddress,
      },
      {
        walletAddress,
      },
    );
  }
}
