import { request } from '@/lib/request';

const baseURL = process.env.NEXT_PUBLIC_WALLET_BASE_URL;

export interface LighterOrderAction {
  action: 'order';
  marketIndex: number;
  baseAmount: number;
  price: number;
  side: 'buy' | 'sell';
  orderType:
    | 'limit'
    | 'market'
    | 'stopLoss'
    | 'stopLossLimit'
    | 'takeProfit'
    | 'takeProfitLimit'
    | 'twap'
    | 'twapSub';
  timeInForce?: string;
  orderExpiryMs?: number;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt?: number;
  nonce: number;
  accountIndex: number;
}

export interface LighterUpdateLeverageAction {
  action: 'updateLeverage';
  marketIndex: number;
  leverage: number;
  marginMode: string;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt: number;
  nonce: number;
  accountIndex: number;
}

export interface LighterWithdraw {
  action: 'withdraw';
  usdcAmount: number;
  fee?: number;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt: number;
  nonce: number;
  accountIndex: number;
}

export interface LighterBuildTransactionResponse {
  txType: number;
  txInfo: string;
  txHash: null;
  hash: string;
}

export function requestBuildLighterTransaction(
  data: LighterOrderAction | LighterUpdateLeverageAction | LighterWithdraw,
) {
  return request.post<LighterBuildTransactionResponse>(
    `${baseURL}/api/lighter/build_transaction`,
    {
      data,
      withCredentials: true,
    },
  );
}

export interface RequestLighterAuthResponse {
  auth: string;
  expiresAt: number;
}

export function requestLighterAuth(data: {
  accountIndex: number;
  expiresInMs: number;
}) {
  return request.post<RequestLighterAuthResponse>(
    `${baseURL}/api/lighter/auth`,
    {
      data,
      withCredentials: true,
    },
  );
}
