import { erc20Abi } from 'viem';
import { useWalletClient, usePublicClient, useSwitchChain } from 'wagmi';
import { useChainId } from 'wagmi';

export const useDepositHypeToken = () => {
  const chainId = useChainId();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { switchChainAsync } = useSwitchChain();
  const depositHypeToken = async (
    toAddress: string,
    tokenMintAddress: string,
    payAmountInNativeDecimals: string,
  ) => {
    if (chainId !== 999) {
      await switchChainAsync({ chainId: 999 });
    }
    const tx = await walletClient?.writeContract({
      address: tokenMintAddress as `0x${string}`,
      abi: erc20Abi,
      functionName: 'transfer',
      args: [toAddress as `0x${string}`, BigInt(payAmountInNativeDecimals)],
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
    depositHypeToken,
  };
};
