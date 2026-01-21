import bs58 from 'bs58';
import { hashTypedData } from 'viem';
import { BridgeNetwork } from './useBridge';

export async function buildBridgeEvmSignature(params: {
  srcAddress: string;
  srcNetwork: BridgeNetwork;
  srcAmount: string;
  dstNetwork: BridgeNetwork;
  dstAddress: string;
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
        { name: 'srcNetwork', type: 'string' },
        { name: 'srcAddress', type: 'string' },
        { name: 'dstNetwork', type: 'string' },
        { name: 'dstAddress', type: 'string' },
        { name: 'srcAmount', type: 'string' },
        { name: 'deadline', type: 'uint256' },
      ],
      BridgeWithProvider: [
        { name: 'srcNetwork', type: 'string' },
        { name: 'srcAddress', type: 'string' },
        { name: 'dstNetwork', type: 'string' },
        { name: 'dstAddress', type: 'string' },
        { name: 'srcAmount', type: 'string' },
        { name: 'deadline', type: 'uint256' },
        { name: 'bridge', type: 'string' },
      ],
    },
    primaryType: params.bridge ? 'BridgeWithProvider' : 'Bridge',
    message: {
      srcNetwork: params.srcNetwork,
      srcAddress: params.srcAddress.startsWith('0x')
        ? params.srcAddress.toLowerCase()
        : params.srcAddress,
      dstNetwork: params.dstNetwork,
      dstAddress: params.dstAddress.startsWith('0x')
        ? params.dstAddress.toLowerCase()
        : params.dstAddress,
      srcAmount: params.srcAmount,
      deadline: BigInt(params.deadline),
      ...(params.bridge && { bridge: params.bridge }),
    },
  });
  return bs58.encode(Buffer.from(hash.substring(2), 'hex')); // hash is 0x prefix hexstring. Remove 0x and encode to bs58;
}

export function getBridgeSignTypedData(params: {
  srcAddress: string;
  srcNetwork: BridgeNetwork;
  srcAmount: string;
  dstNetwork: BridgeNetwork;
  dstAddress: string;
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
      Bridge: [
        { name: 'srcNetwork', type: 'string' },
        { name: 'srcAddress', type: 'string' },
        { name: 'dstNetwork', type: 'string' },
        { name: 'dstAddress', type: 'string' },
        { name: 'srcAmount', type: 'string' },
        { name: 'deadline', type: 'uint256' },
      ],
      BridgeWithProvider: [
        { name: 'srcNetwork', type: 'string' },
        { name: 'srcAddress', type: 'string' },
        { name: 'dstNetwork', type: 'string' },
        { name: 'dstAddress', type: 'string' },
        { name: 'srcAmount', type: 'string' },
        { name: 'deadline', type: 'uint256' },
        { name: 'bridge', type: 'string' },
      ],
    },
    primaryType: params.bridge ? 'BridgeWithProvider' : 'Bridge',
    message: {
      srcNetwork: params.srcNetwork,
      srcAddress: params.srcAddress.startsWith('0x')
        ? params.srcAddress.toLowerCase()
        : params.srcAddress,
      dstNetwork: params.dstNetwork,
      dstAddress: params.dstAddress.startsWith('0x')
        ? params.dstAddress.toLowerCase()
        : params.dstAddress,
      srcAmount: params.srcAmount,
      deadline: params.deadline,
      ...(params.bridge && { bridge: params.bridge }),
    },
  };
}
