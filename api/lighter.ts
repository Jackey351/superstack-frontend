import { request } from '@/lib/request';

const baseURL = process.env.NEXT_PUBLIC_WALLET_BASE_URL;

type OrderAction = {
  action: 'order';
  marketIndex: number;
  baseAmount: number;
  price: number;
  side: string;
  orderType: string;
  timeInForce: string;
  orderExpiryMs: number;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt: number;
  nonce: number;
  accountIndex: number;
};

type UpdateLeverageAction = {
  action: 'updateLeverage';
  marketIndex: number;
  leverage: number;
  marginMode: string;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt: number;
  nonce: number;
  accountIndex: number;
};

type Withdraw = {
  action: 'withdraw';
  usdcAmount: number;
  fee?: number;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt: number;
  nonce: number;
  accountIndex: number;
};

type BuildTransactionResponse = {
  txType: number;
  txInfo: string;
  txHash: null;
  hash: string;
};

export function requestBuildTransaction(
  data: OrderAction | UpdateLeverageAction | Withdraw,
) {
  return request.post<BuildTransactionResponse>(
    `${baseURL}/api/lighter/build_transaction`,
    {
      data,
      withCredentials: true,
    },
  );
}

export type RequestAuthResponse = {
  auth: string;
  expiresAt: number;
};

export function requestAuth(data: {
  accountIndex: number;
  expiresInMs: number;
}) {
  return request.post<RequestAuthResponse>(`${baseURL}/api/lighter/auth`, {
    data,
    withCredentials: true,
  });
}
