import { isHyperliquidTestnet } from '@/constants';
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
  const token = isHyperliquidTestnet()
    ? 'USDC:0xeb62eee3685fc4c43992febcd9e75443'
    : 'USDC:0x6d1e7cde53ba9467b783cb7c530ce054';
  if (direction === 'toPerps') {
    return hyperliquidService.orders?.sendAsset(
      {
        destination: walletAddress,
        sourceDex: 'spot',
        destinationDex: '',
        token,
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
        destination: walletAddress,
        sourceDex: '',
        destinationDex: 'spot',
        token,
        amount,
        fromSubAccount: subAccountAddress,
      },
      {
        walletAddress,
      },
    );
  }
}
