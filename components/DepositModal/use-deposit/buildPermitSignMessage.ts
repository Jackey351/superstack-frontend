import bs58 from 'bs58';
import { hashTypedData, PublicClient } from 'viem';
import USDCAbi from '../USDCAbi.json';
import { ethers } from 'ethers';

export async function buildPermitSignMessage(
  params: {
    owner: string;
    spender: string;
    value: bigint;
    deadline: number;
    contractAddress: string;
    chainId: number;
  },
  publicClient: PublicClient,
) {
  const [nonce, version, name] = await Promise.all([
    publicClient.readContract({
      address: params.contractAddress as `0x${string}`,
      abi: USDCAbi,
      functionName: 'nonces',
      args: [params.owner as `0x${string}`],
    }),
    publicClient.readContract({
      address: params.contractAddress as `0x${string}`,
      abi: USDCAbi,
      functionName: 'version',
      args: [],
    }),
    publicClient.readContract({
      address: params.contractAddress as `0x${string}`,
      abi: USDCAbi,
      functionName: 'name',
      args: [],
    }),
  ]);
  const domain = {
    name: name as string,
    version: version as string,
    chainId: params.chainId,
    verifyingContract: params.contractAddress as `0x${string}`,
  };
  const types = {
    Permit: [
      {
        name: 'owner',
        type: 'address',
      },
      {
        name: 'spender',
        type: 'address',
      },
      {
        name: 'value',
        type: 'uint256',
      },
      {
        name: 'nonce',
        type: 'uint256',
      },
      {
        name: 'deadline',
        type: 'uint256',
      },
    ],
  };
  const value = {
    owner: params.owner as `0x${string}`,
    spender: params.spender as `0x${string}`,
    value: params.value,
    nonce: nonce,
    deadline: BigInt(params.deadline),
  };
  const hash = hashTypedData({
    domain,
    types,
    primaryType: 'Permit',
    message: value,
  });

  return {
    domain,
    types,
    value,
    bs58Message: bs58.encode(ethers.getBytes(hash)),
    message: value,
    hash,
  };
  // return bs58.encode(Buffer.from(hash.substring(2), 'hex')); // hash is 0x prefix hexstring. Remove 0x and encode to bs58;
}
