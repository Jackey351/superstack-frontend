import { useWalletClient, usePublicClient, useSwitchChain } from 'wagmi';
import { useChainId } from 'wagmi';

export const useDepositHype = () => {
  const chainId = useChainId();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { switchChainAsync } = useSwitchChain();
  const depositHype = async (
    toAddress: string,
    payAmountInNativeDecimals: string,
  ) => {
    if (chainId !== 999) {
      await switchChainAsync({ chainId: 999 });
    }
    const tx = await walletClient?.sendTransaction({
      to: toAddress as `0x${string}`,
      value: BigInt(payAmountInNativeDecimals),
    });
    const receipt = await publicClient?.waitForTransactionReceipt({
      hash: tx as `0x${string}`,
    });
    if (!receipt) {
      throw new Error('Transaction failed');
    }

    return tx;
  };
  return {
    depositHype,
  };
};
