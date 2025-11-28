import { hexZeroPadTo32, Options } from '@layerzerolabs/lz-v2-utilities';
import { bytesToHex, erc20Abi, maxUint256, pad, parseUnits } from 'viem';
import {
  useChainId,
  usePublicClient,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import { layerzeroAbi } from '../layerzero/layerzero.abi';
import { queryMsg } from '../layerzero/queryMsg';
import { chainConfig, hypercore, oftAddress } from '../layerzero/usdeConfig';
import { ChainType, DepositStatus, useDepositStatus } from '../store';
import { getEvmChainId, getEvmUsdeContractAddress } from './utils';

const buildSendParams = (
  receiverAddress: `0x${string}`,
  amount: bigint,
  tolerance: number,
) => {
  const options = Options.newOptions()
    .addExecutorComposeOption(0, hypercore.options.compose.gas, 0)
    .toBytes();

  return {
    dstEid: hypercore.eid,
    to: hexZeroPadTo32(hypercore.composer.address) as `0x${string}`,
    amountLD: amount,
    minAmountLD:
      (amount * BigInt(((1 - tolerance) * 10000).toFixed(0))) / BigInt(10000),
    extraOptions: bytesToHex(options) as `0x${string}`,
    composeMsg: pad(receiverAddress, { size: 64 }) as `0x${string}`,
    oftCmd: '0x' as `0x${string}`,
  };
};

export const useDepositEvmUsde = () => {
  const chainId = useChainId();
  const [, setDepositStatus] = useDepositStatus();

  const publicClient = usePublicClient();
  const { switchChainAsync } = useSwitchChain();

  const { writeContractAsync } = useWriteContract();

  const bridgeEvmUsde = async (
    selectedChain: ChainType,
    senderAddress: `0x${string}`,
    receiverAddress: string | undefined,
    payAmountInNative: string,
  ) => {
    if (!publicClient) {
      throw new Error('Public client not found');
    }

    const selectedChainId = getEvmChainId(selectedChain);

    if (chainId !== selectedChainId) {
      await switchChainAsync({ chainId: selectedChainId });
    }

    const config = chainConfig[selectedChain as 'arbitrum'];
    const amountLD = parseUnits(payAmountInNative, config.token.decimals);

    let totalSteps = 2;
    let currentStep = 0;
    if (selectedChain === ChainType.ETHEREUM) {
      const tokenAddress = getEvmUsdeContractAddress(
        selectedChain,
      ) as `0x${string}`;
      const allowance = await publicClient.readContract({
        address: tokenAddress,
        abi: erc20Abi,
        functionName: 'allowance',
        args: [senderAddress, oftAddress],
      });

      if (allowance < amountLD) {
        totalSteps = 3;
        currentStep += 1;
        setDepositStatus({
          status: DepositStatus.APPROVING,
          currentStep,
          totalSteps,
          token: config.token.symbol,
        });
        const approveTx = await writeContractAsync({
          address: tokenAddress,
          abi: erc20Abi,
          functionName: 'approve',
          args: [oftAddress, maxUint256],
        });

        const appproveReceipt = await publicClient?.waitForTransactionReceipt({
          hash: approveTx as `0x${string}`,
        });

        if (!appproveReceipt) {
          throw new Error('Transaction failed');
        }
      }
    }

    const sendParams = buildSendParams(
      receiverAddress as `0x${string}`,
      amountLD,
      // slippage
      0.005,
    );

    currentStep += 1;
    setDepositStatus({
      status: DepositStatus.BRIDGING,
      currentStep,
      totalSteps,
    });

    const msgFee = await publicClient.readContract({
      address: oftAddress,
      abi: layerzeroAbi,
      functionName: 'quoteSend',
      args: [sendParams, false],
    });

    const tx = await writeContractAsync({
      address: oftAddress,
      abi: layerzeroAbi,
      functionName: 'send',
      args: [sendParams, msgFee, senderAddress as `0x${string}`],
      value: msgFee.nativeFee,
    });

    const receipt = await publicClient?.waitForTransactionReceipt({
      hash: tx as `0x${string}`,
    });

    if (!receipt) {
      throw new Error('Transaction failed');
    }

    currentStep += 1;
    setDepositStatus({
      status: DepositStatus.BRIDGING,
      currentStep,
      totalSteps,
      toChainName: 'HyperCore',
    });

    await queryMsg(tx as `0x${string}`);

    return tx;
  };
  return {
    bridgeEvmUsde,
  };
};
