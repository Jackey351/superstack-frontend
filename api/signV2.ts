import { isHyperliquidTestnet } from '@/constants';
import axios, { AxiosError } from 'axios';
import { Network } from 'superstack-wallet-sdk';
const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_WALLET_BASE_URL}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface SignRequestV2 {
  user_id: string;
  address: string;
  network: Network;
  tx: {
    EthereumEip712: {
      domain: {
        name: string;
        version: string;
        chainId: number;
        verifyingContract: `0x${string}`;
      };
      types: Record<string, Array<{ name: string; type: string }>>;
      primaryType: string;
      message: Record<string, unknown>;
    };
  };
}

export async function signMessageV2(request: SignRequestV2): Promise<string> {
  try {
    const signRequest = request;
    console.info('SignRequestV2: ', signRequest);
    // deposit
    // {
    //     "user_id": "ba3004a6-ab6c-4899-87f8-55c48df6be37",
    //     "address": "0xf59086794aebc7c53a4eb8eec15aed3008f93c30",
    //     "network": "Ethereum",
    //     "tx": {
    //         "EthereumEip712": {
    //             "domain": {
    //                 "name": "SUPERSTACK",
    //                 "version": "1",
    //                 "chainId": 999,
    //                 "verifyingContract": "0x0000000000000000000000000000000000000000"
    //             },
    //             "types": {
    //                 "Bridge": [
    //                     {
    //                         "name": "userNetwork",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "userAddress",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "targetNetwork",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "targetAddress",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "amountIn",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "deadline",
    //                         "type": "uint256"
    //                     }
    //                 ]
    //             },
    //             "primaryType": "Bridge",
    //             "message": {
    //                 "userNetwork": "arb_usdc",
    //                 "userAddress": "0x9c2f7c42851ebf94859bfd358ee5e3572446b02e",
    //                 "targetNetwork": "hypercore",
    //                 "targetAddress": "0xf59086794aebc7c53a4eb8eec15aed3008f93c30",
    //                 "amountIn": "0.01",
    //                 "deadline": 1758829761
    //             }
    //         }
    //     }
    // }
    // withdraw
    // {
    //     "user_id": "ba3004a6-ab6c-4899-87f8-55c48df6be37",
    //     "address": "0xf59086794aebc7c53a4eb8eec15aed3008f93c30",
    //     "network": "Ethereum",
    //     "tx": {
    //         "EthereumEip712": {
    //             "domain": {
    //                 "name": "SUPERSTACK",
    //                 "version": "1",
    //                 "chainId": 999,
    //                 "verifyingContract": "0x0000000000000000000000000000000000000000"
    //             },
    //             "types": {
    //                 "Bridge": [
    //                     {
    //                         "name": "userNetwork",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "userAddress",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "targetNetwork",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "targetAddress",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "amountIn",
    //                         "type": "string"
    //                     },
    //                     {
    //                         "name": "deadline",
    //                         "type": "uint256"
    //                     }
    //                 ]
    //             },
    //             "primaryType": "Bridge",
    //             "message": {
    //                 "userNetwork": "hypercore",
    //                 "userAddress": "0xf59086794aebc7c53a4eb8eec15aed3008f93c30",
    //                 "targetNetwork": "arb_usdc",
    //                 "targetAddress": "0x4e1d59018dab0cdc979b18ee287de7f610ebac6d",
    //                 "amountIn": "0.01",
    //                 "deadline": 1758829833
    //             }
    //         }
    //     }
    // }
    const response = await api.post<{ signature: string }>(
      `/sign2`,
      signRequest,
      {
        withCredentials: true,
      },
    );
    return response.data.signature;
  } catch (e: unknown) {
    if (e instanceof AxiosError && e.response?.status === 401) {
      window.dispatchEvent(new Event('session-expired'));
      throw new Error('Session expired'); //TODO: replace with axios interceptors
    }
    throw e;
  }
}

export function requestSignHyperliquidTransaction(params: unknown) {
  return api.post<{
    payload: {
      action: unknown;
      signature: {
        r: string;
        s: string;
        v: number;
      };
      nonce: number;
      vaultAddress?: string;
      expiresAfter?: number;
    };
  }>('/sign_for_exchange', params, {
    withCredentials: true,
  });
}

export function requestPostHyperliquidTransaction(params: unknown) {
  return api
    .post<
      | {
          status: 'err';
          response: string;
        }
      | {
          status: 'ok';
          response: {
            type: string;
            data: {
              statuses: unknown[];
              status?: { error: string };
            };
          };
        }
    >(
      isHyperliquidTestnet()
        ? 'https://api.hyperliquid-testnet.xyz/exchange'
        : 'https://api.hyperliquid.xyz/exchange',
      params,
    )
    .then((res) => res.data);
}
