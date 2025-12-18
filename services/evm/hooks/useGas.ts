import { useActiveWallet } from '@/context/wallet';
import { formatEther } from 'viem';
import { evmWalletService } from '..';
import { arbitrum } from 'viem/chains';
import { formatAddress } from '@/lib/utils';

export function useGas() {
  const { wallet } = useActiveWallet();

  const handleGas = async (chain = arbitrum) => {
    if (!wallet?.ethereumAddress) {
      return;
    }
    const publicClient = evmWalletService.getPublicClient(chain);
    const balance = await publicClient.getBalance({
      address: wallet?.ethereumAddress,
    });
    console.log(Number(formatEther(balance)));

    if (Number(formatEther(balance)) < 0.0012) {
      throw new Error(
        `${formatAddress(wallet?.ethereumAddress)} has insufficient gas on Arbitrum`,
        {
          cause: 'showErrorMessage',
        },
      );
    }
  };

  return handleGas;
}
