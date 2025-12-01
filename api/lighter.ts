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

export interface LighterTransfer {
  action: 'transfer';
  usdcAmount: number;
  fee?: number;
  fromAccountIndex: number;
  toAccountIndex: number;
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

export interface LighterCreateSubAccount {
  action: 'create_sub_account';
  name: string;
  fromAccountIndex: number;
  apiKeyIndex: number;
  expiredAt: number;
  nonce: number;
  accountIndex: number;
}

export function requestBuildLighterTransaction(
  data:
    | LighterOrderAction
    | LighterUpdateLeverageAction
    | LighterWithdraw
    | LighterCreateSubAccount
    | LighterTransfer,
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

export type LighterPublicPoolMetadata = {
  account_index: number;
  account_type: number;
  annual_percentage_yield: number;
  code: number;
  l1_address: string;
  master_account_index: number;
  name: string;
  operator_fee: string;
  status: number;
  total_asset_value: string;
  total_shares: number;
};

export async function fetchLighterProtocolVault(_data: {
  accountIndex?: number;
}) {
  const query = new URLSearchParams({
    filter: 'protocol',
    index: '281474976710655',
    limit: '100',
  });

  if (_data.accountIndex !== undefined) {
    query.append('accountIndex', _data.accountIndex.toString());
  }
  const response = await fetch(
    `https://mainnet.zklighter.elliot.ai/api/v1/publicPoolsMetadata?${query.toString()}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch lighter protocol vault');
  }

  const json = (await response.json()) as {
    public_pools: LighterPublicPoolMetadata[];
  };

  return json.public_pools;
}

export async function fetchLighterUserVault(_data: { accountIndex: number }) {
  let currentIndex = 281474976710655;
  const allPublicPools: LighterPublicPoolMetadata[] = [];

  const query = new URLSearchParams({
    filter: 'user',
    limit: '100',
  });

  if (_data.accountIndex !== undefined) {
    query.append('accountIndex', _data.accountIndex.toString());
  }

  while (true) {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/publicPoolsMetadata?${query.toString()}&index=${currentIndex}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch lighter user vault');
    }

    const json = (await response.json()) as {
      public_pools: LighterPublicPoolMetadata[];
    };

    if (!json.public_pools || json.public_pools.length === 0) {
      break;
    }

    allPublicPools.push(...json.public_pools);

    const lastPool = json.public_pools[json.public_pools.length - 1];
    currentIndex = lastPool.account_index;
  }

  return allPublicPools.toSorted(
    (a, b) => Number(b.total_asset_value) - Number(a.total_asset_value),
  );
}
