import bs58 from 'bs58';
import { hashTypedData } from 'viem';
import { BridgeNetwork } from './useBridge';

export async function buildBridgeEvmSignature(params: {
  sourceAddress: string;
  sourceNetwork: BridgeNetwork;
  uiAmount: string;
  targetNetwork: BridgeNetwork;
  targetAddress: string;
  deadline: number;
  bridge?: string;
}) {
  const hash = hashTypedData({
    domain: {
      name: 'SUPERSTACK',
      version: '1',
      chainId: 999,
      verifyingContract: '0x0000000000000000000000000000000000000000',
    },
    types: {
      Bridge: [
        { name: 'userNetwork', type: 'string' },
        { name: 'userAddress', type: 'string' },
        { name: 'targetNetwork', type: 'string' },
        { name: 'targetAddress', type: 'string' },
        { name: 'amountIn', type: 'string' },
        { name: 'deadline', type: 'uint256' },
        { name: 'bridge', type: 'string' },
      ],
    },
    primaryType: (params.bridge ? 'BridgeWithProvider' : 'Bridge') as 'Bridge',
    message: {
      userNetwork: params.sourceNetwork,
      userAddress: params.sourceAddress.startsWith('0x')
        ? params.sourceAddress.toLowerCase()
        : params.sourceAddress,
      targetNetwork: params.targetNetwork,
      targetAddress: params.targetAddress.startsWith('0x')
        ? params.targetAddress.toLowerCase()
        : params.targetAddress,
      amountIn: params.uiAmount,
      deadline: BigInt(params.deadline),
      ...(params.bridge && { bridge: params.bridge }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any,
  });
  return bs58.encode(Buffer.from(hash.substring(2), 'hex')); // hash is 0x prefix hexstring. Remove 0x and encode to bs58;
}

export function getBridgeSignTypedData(params: {
  sourceAddress: string;
  sourceNetwork: BridgeNetwork;
  uiAmount: string;
  targetNetwork: BridgeNetwork;
  targetAddress: string;
  deadline: number;
  bridge?: string;
}) {
  return {
    domain: {
      name: 'SUPERSTACK',
      version: '1',
      chainId: 999,
      verifyingContract:
        '0x0000000000000000000000000000000000000000' as `0x${string}`,
    },
    types: {
      BridgeWithProvider: [
        { name: 'userNetwork', type: 'string' },
        { name: 'userAddress', type: 'string' },
        { name: 'targetNetwork', type: 'string' },
        { name: 'targetAddress', type: 'string' },
        { name: 'amountIn', type: 'string' },
        { name: 'deadline', type: 'uint256' },
        { name: 'bridge', type: 'string' },
      ],
    },
    primaryType: params.bridge ? 'BridgeWithProvider' : 'Bridge',
    message: {
      userNetwork: params.sourceNetwork,
      userAddress: params.sourceAddress.startsWith('0x')
        ? params.sourceAddress.toLowerCase()
        : params.sourceAddress,
      targetNetwork: params.targetNetwork,
      targetAddress: params.targetAddress.startsWith('0x')
        ? params.targetAddress.toLowerCase()
        : params.targetAddress,
      amountIn: params.uiAmount,
      deadline: params.deadline,
      ...(params.bridge && { bridge: params.bridge }),
    },
  };
}
