import { erc20Abi, parseUnits } from 'viem';
import { usePublicClient, useSwitchChain, useWriteContract } from 'wagmi';
import { useChainId } from 'wagmi';
import { useCallback } from 'react';
import {
  ChainType,
  DepositStatus,
  useDepositStatus,
  useTargetChain,
} from '../store';
import {
  getEvmChainId,
  getEvmUsdcContractAddress,
  getChainName,
} from './utils';
import { useActiveWallet } from 'superstack-wallet-sdk';
// import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
// import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';

// const getBridgeNetwork = (chain: ChainType) => {
//   switch (chain) {
//     case ChainType.ETHEREUM:
//       return 'eth_usdc';
//     case ChainType.ARBITRUM:
//       return 'arb_usdc';
//     case ChainType.BASE:
//       return 'base_usdc';
//     case ChainType.BSC:
//       return 'bsc_usdc';
//     default:
//       return 'eth_usdc';
//   }
// };

export const useDepositEvmUsdc = () => {
  const { wallet } = useActiveWallet();
  const evmAddress = wallet?.ethereumAddress;
  const chainId = useChainId();

  // const handleBridge = useBridge();
  const [, setDepositStatus] = useDepositStatus();
  const [targetChain] = useTargetChain();

  const { writeContractAsync } = useWriteContract();

  const publicClient = usePublicClient();
  const { switchChainAsync } = useSwitchChain();
  const transferUsdc = useCallback(
    async (
      selectedChain: ChainType,
      toAddress: string,
      payAmountInNative: string,
      decimal: number,
    ) => {
      if (!evmAddress) {
        throw new Error('Wallet client not found');
      }

      const selectedChainId = getEvmChainId(selectedChain);
      if (chainId !== selectedChainId) {
        await switchChainAsync({ chainId: selectedChainId });
      }
      const contract = getEvmUsdcContractAddress(
        selectedChain,
      ) as `0x${string}`;
      const payAmountInNativeDecimals = parseUnits(payAmountInNative, decimal);

      setDepositStatus({
        status: DepositStatus.SIGNING,
        currentStep: 1,
        totalSteps: 3,
      });
      const tx = await writeContractAsync({
        address: contract,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [toAddress as `0x${string}`, payAmountInNativeDecimals],
      });
      // await new Promise((r) => {
      //   setTimeout(() => r(''), 3000);
      // });

      setDepositStatus({
        status: DepositStatus.DEPOSITING,
        currentStep: 2,
        totalSteps: 3,
        fromChainName: getChainName(selectedChain),
        toChainName:
          targetChain === ChainType.HYPERCORE_SPOT
            ? 'HyperCore Spot'
            : 'HyperCore',
      });
      const receipt = await publicClient?.waitForTransactionReceipt({
        hash: tx as `0x${string}`,
      });
      if (!receipt) {
        throw new Error('Transaction failed');
      }
      // const tx = await new Promise((r) => {
      //   setTimeout(() => r('0x123'), 3000);
      // });

      setDepositStatus({
        status: DepositStatus.BRIDGING,
        currentStep: 3,
        totalSteps: 3,
        toChainName: 'HyperCore',
      });
      // // trigger bridge
      // await handleBridge({
      //   uiAmount: payAmountInNative,
      //   sourceAddress: toAddress,
      //   sourceNetwork: getBridgeNetwork(selectedChain),
      //   targetNetwork: 'hypercore',
      //   targetAddress: evmAddress,
      //   depositTxHash: tx as `0x${string}`,
      // });
      // if (targetChain === ChainType.HYPERCORE_SPOT) {
      //   await collectHyperliquidBalance('toSpot', payAmountInNative);
      // }
      // await new Promise((r) => {
      //   setTimeout(() => r(''), 5000);
      // });
      return tx;
    },
    [
      evmAddress,
      chainId,
      setDepositStatus,
      writeContractAsync,
      publicClient,
      targetChain,
      switchChainAsync,
    ],
  );
  return {
    transferUsdc,
  };
};
