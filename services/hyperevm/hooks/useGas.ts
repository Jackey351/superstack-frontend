import { useActiveWallet } from '@/context/wallet';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
import { hyperEvmTransferService } from '..';
import { formatEther } from 'viem';
import { isPerpsUSDC, isSpotUSDC } from '@/constants';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { useAtomValue } from 'jotai';
import { tokenListAtom } from '@/components/ActiveWallet/atoms';

const transferUSDCAmount = 2;

export function useGas() {
  const handleBridge = useBridge();
  const { wallet } = useActiveWallet();
  const tokenList = useAtomValue(tokenListAtom);

  const getUSDCBalance = (token?: AccountToken) => {
    return Number(
      token?.withdrawable ? token?.withdrawable : (token?.displayAmount ?? '0'),
    );
  };
  const handleGas = async () => {
    if (!wallet?.ethereumAddress) {
      return;
    }
    const publicClient = hyperEvmTransferService.getPublicClient();
    const balance = await publicClient.getBalance({
      address: wallet?.ethereumAddress,
    });
    console.log(Number(formatEther(balance)));

    if (Number(formatEther(balance)) < 0.01) {
      const spotUSDC = tokenList.find((token) => isSpotUSDC(token.address));
      const perpsUSDC = tokenList.find((token) => isPerpsUSDC(token.address));

      const spotUSDCPayBalance = getUSDCBalance(spotUSDC);
      const perpsUSDCPayBalance = getUSDCBalance(perpsUSDC);

      if (
        perpsUSDCPayBalance < transferUSDCAmount &&
        spotUSDCPayBalance >= transferUSDCAmount
      ) {
        await collectHyperliquidBalance({
          walletAddress: wallet.ethereumAddress!,
          mainAddressForSigner: wallet.ethereumMainAddress ?? '',
          isUnifiedMode: wallet.isMainUnifiedMode ?? false,
          direction: 'toPerps',
          amount: String(transferUSDCAmount),
        });
      } else if (
        perpsUSDCPayBalance < transferUSDCAmount &&
        spotUSDCPayBalance < transferUSDCAmount
      ) {
        throw new Error('Insufficient USDC balance', {
          cause: 'showErrorMessage',
        });
      }

      return handleBridge({
        uiAmount: String(transferUSDCAmount),
        sourceAddress: wallet.ethereumAddress,
        sourceNetwork: 'hypercore',
        targetNetwork: 'hyperevm_hype',
        targetAddress: wallet.ethereumAddress,
      });
    }
  };
  return handleGas;
}
