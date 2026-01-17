import { HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS } from '@/constants';
import { hyperliquidService } from '@/services/hyperliquid';

export async function collectHyperliquidBalance({
  walletAddress,
  direction,
  amount,
  subAccountAddress,
  mainAddressForSigner,
  isUnifiedMode,
}: {
  walletAddress: string;
  direction: 'toPerps' | 'toSpot';
  amount: string;
  subAccountAddress?: string;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
}) {
  if (direction === 'toPerps') {
    return hyperliquidService.orders?.sendAsset(
      {
        destination: walletAddress,
        sourceDex: 'spot',
        destinationDex: '',
        token: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
        amount,
        fromSubAccount: subAccountAddress,
      },
      {
        mainAddressForSigner,
        isUnifiedMode,
      },
    );
  } else {
    return hyperliquidService.orders?.sendAsset(
      {
        destination: walletAddress,
        sourceDex: '',
        destinationDex: 'spot',
        token: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
        amount,
        fromSubAccount: subAccountAddress,
      },
      {
        mainAddressForSigner,
        isUnifiedMode,
      },
    );
  }
}
