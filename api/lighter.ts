import { request } from '@/lib/request';

const baseURL = process.env.NEXT_PUBLIC_WALLET_BASE_URL;

export interface LighterOrderAction {
  type: 'order';
  market_index: number;
  base_amount: number;
  price: number;
  side: 'buy' | 'sell';
  order_type:
    | 'limit'
    | 'market'
    | 'stopLoss'
    | 'stopLossLimit'
    | 'takeProfit'
    | 'takeProfitLimit'
    | 'twap'
    | 'twapSub';
  time_in_force?: string;
  order_expiry_ms?: number;
  from_account_index: number;
  api_key_index: number;
  expired_at?: number;
  nonce: number;
  account_index: number;
}

export interface LighterUpdateLeverageAction {
  type: 'update_leverage';
  market_index: number;
  leverage: number;
  margin_mode: string;
  from_account_index: number;
  api_key_index: number;
  expired_at: number;
  nonce: number;
  account_index: number;
}

export interface LighterWithdraw {
  type: 'withdraw';
  usdc_amount: number;
  fee?: number;
  from_account_index: number;
  api_key_index: number;
  expired_at: number;
  nonce: number;
  account_index: number;
}

export interface LighterTransfer {
  type: 'transfer';
  to_account_index: number;
  usdc_amount: number;
  fee?: number;
  memo_hex?: string;
  from_account_index: number;
  api_key_index: number;
  expired_at: number;
  nonce: number;
  account_index: number;
}

export interface LighterCreateSubAccount {
  type: 'create_sub_account';
  from_account_index: number;
  api_key_index: number;
  expired_at: number;
  nonce: number;
  account_index: number;
}

export interface LighterBuildTransactionResponse {
  tx_type: number;
  tx_info: string;
  tx_hash: null;
  hash: string;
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
    `${baseURL}/lighter/build_transaction`,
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
  account_index: number;
  expires_in_ms: number;
}) {
  return request.post<RequestLighterAuthResponse>(`${baseURL}/lighter/auth`, {
    data,
    withCredentials: true,
  });
}

export function requestChangeKey(account_index: number) {
  return request.post<RequestLighterAuthResponse>(
    `${baseURL}/lighter/change_key`,
    {
      headers: {
        'Content-Type': 'application/json',
      },
      data: { account_index },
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
