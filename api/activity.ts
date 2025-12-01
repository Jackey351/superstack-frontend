import { isHyperliquidTestnet } from '@/constants';
import { request } from '@/lib/request';
import { HyperliquidSpotBalance } from '@/services/hyperliquid';
import { WebData2Response } from '@nktkas/hyperliquid';
import HypeIcon from '@/public/hyperliquid.webp';
import { BorrowedAsset, CollateralAsset } from 'superstack-wallet-sdk';
import { lighterService } from '@/services/lighter';
import { requestLighterAuth } from './lighter';

export enum ActivityChainFilter {
  SOLANA = 0,
  HyperCore = 1,
  HyperEVM = 2,
}

export interface ActivityItem {
  tx_signature: string;
  activity_type:
    | 'sub_account_transfer'
    | 'vault_deposit'
    | 'vault_withdraw'
    | 'vault_create'
    | 'swap'
    | 'limit_order'
    | 'send'
    | 'receive'
    | 'transfer'
    | 'perp_trade'
    | 'spot_trade'
    | 'margin_change'
    | 'stake'
    | 'unstake'
    | 'borrow'
    | 'repay'
    | 'add_margin'
    | 'liquidation';
  margin_mode?: string;
  token_mint?: string;
  token_name?: string;
  token_symbol?: string;
  token_image?: string;
  token_decimals?: number;
  token_amount?: number;
  token_ui_amount?: number;
  base_mint?: string;
  base_name?: string;
  base_symbol?: string;
  base_image?: string;
  base_decimals?: number;
  base_amount?: number;
  base_ui_amount?: number;
  usd_value?: number;
  timestamp: number;
  block_time?: number;
  slot?: number;
  chain: ActivityChainFilter;
  category:
    | 'sub_account_transfer'
    | 'vault_deposit'
    | 'vault_withdraw'
    | 'vault_create'
    | 'deposit'
    | 'withdraw'
    | 'transfer'
    | 'spot_trade'
    | 'perp_trade'
    | 'open_position'
    | 'close_position'
    | 'margin_increase'
    | 'margin_decrease'
    | 'margin_adjustment'
    | 'leverage_adjustment'
    | 'margin_mode_change'
    | 'market_buy'
    | 'market_sell'
    | 'buy'
    | 'sell'
    | 'trade'
    | 'swap'
    | 'limit_sell'
    | 'stake'
    | 'unstake'
    | 'borrow'
    | 'repay'
    | 'add_margin'
    | 'liquidation';
  exchange?: string;
  token?: string;
  amount?: string | number;
  from_address?: string;
  to_address?: string;
  leverage?: string;
  change?: number;
  direction?: string;
  isPositive?: boolean;
  limit_price?: string;
  sell_token?: string;
  sell_amount?: string;
  size?: string;
  buy_token?: string;
  buy_token_image?: string;
  buy_amount?: string;
  price?: string;
  trading_pair?: string;
  order_type?: string;
  side?: string;
  fee?: string;
  fee_token?: string;
  fee_decimals?: string;
  metadata?: {
    side?: string;
    dir?: string;
    direction?: string;
    position_action?: string;
    category?: string;
    exchange?: string;
    from_address?: string;
    to_address?: string;
    vault?: string;
    validator?: string;
    amm?: string;
    closedPnl?: number;
    trade_type?: string;
    account_type?: 'spot' | 'perp';
    event_type?:
      | 'create_order'
      | 'trade'
      | 'cancel_order'
      | 'vault_deposit'
      | 'vault_withdraw'
      | 'vault_withdrawal_processed'
      | 'vault_withdrawal_requested';
    order_type?: string;
    order_direction?: 'buy' | 'sell';
    trade_direction?: 'buy' | 'sell';
    transfer_type?: 'sub_account_transfer' | 'sub_account_spot_transfer';
    bridge_id?: string;
    bridge_user_network?: string;
    bridge_pay_status?: string;
    bridge_target_network?: string;
    vault_type?: string;
    vault_name?: string;
    share_token?: string;
    current_ltv?: number;
    total_collateral_assets?: Record<CollateralAsset, string>;
    remaining_collateral_assets?: Record<CollateralAsset, string>;
    collateral_assets?: Record<CollateralAsset, string>;
    new_collateral_assets?: Record<CollateralAsset, string>;
    added_collateral_assets?: Record<CollateralAsset, string>;
    borrowed_amount?: string;
    borrowed_asset?: BorrowedAsset;
  };
}
export function fetchActivity(params: {
  isDepositWithdraw?: boolean;
  wallet_address: string;
  // chain?: ActivityChainFilter;
  limit?: number;
  before_timestamp?: number;
  cursor?: string;
  accountType?: 'main' | 'sub_account' | 'vault';
  // activity_type?: 'swap' | 'limit_order' | 'transfer' | 'other';
}) {
  return request
    .get<{
      data: ActivityItem[];
      has_more: boolean;
      limit: number;
      next_cursor: string | null;
      next_timestamp: number | null;
    }>(
      params.isDepositWithdraw
        ? '/api/activity/deposit-withdraw'
        : '/api/activity',
      {
        headers: {
          'x-cursor': params.cursor,
        },
        params: {
          ...params,
          isHyperliquidMainnet: !isHyperliquidTestnet(),
        },
      },
    )
    .then((res) => {
      return {
        ...res,
        data: res.data.map((item) => ({
          ...item,
          token_symbol: ['stake', 'unstake'].includes(item.activity_type)
            ? 'HYPE'
            : item.token_symbol,
          token_image: ['stake', 'unstake'].includes(item.activity_type)
            ? HypeIcon.src
            : item.token_image,
        })),
      };
    });
}

export function fetchVaultDepositWithdrawActivity(params: {
  wallet_address: string;
  vault_address?: string;
  limit?: number;
  before_timestamp?: number;
  cursor?: string;
}) {
  return request
    .get<{
      data: ActivityItem[];
      has_more: boolean;
      limit: number;
      next_cursor: string | null;
    }>('/api/activity/vault-deposit-withdraw', {
      headers: {
        'x-cursor': params.cursor,
      },
      params: {
        ...params,
      },
    })
    .then((res) => {
      return {
        ...res,
        data: res.data.map((item) => ({
          ...item,
          token_symbol: ['stake', 'unstake'].includes(item.activity_type)
            ? 'HYPE'
            : item.token_symbol,
          token_image: ['stake', 'unstake'].includes(item.activity_type)
            ? HypeIcon.src
            : item.token_image,
        })),
      };
    });
}

type DepositWithdrawData = {
  time: number;
  hash: string;
  amount: string;
  token: string;
  fromAddress: string;
  toAddress: string;
};

export function recordActivity(data: {
  wallet_address: string;
  activities: {
    // userNonFundingLedgerUpdates?: UserNonFundingLedgerUpdate[];
    // userFills?: Fill[];
    // perpsOrder?: {
    //   order?: OrderParameters;
    //   twapOrder?: TwapOrderParameters['twap'];
    //   orderResponse?: OrderResponse['response']['data']['statuses'];
    //   twapOrderResponse?: TwapOrderResponse['response']['data']['status'];
    //   symbol: string;
    //   tokenImage: string;
    //   leverage: number;
    //   leverageType: LeverageType;
    // };
    // hypercoreOrder?: {
    //   order?: OrderParameters;
    //   twapOrder?: TwapOrderParameters['twap'];
    //   orderResponse?: OrderResponse['response']['data']['statuses'];
    //   twapOrderResponse?: TwapOrderResponse['response']['data']['status'];
    //   symbol: string;
    //   tokenImage: string;
    //   universeName: string;
    // };
    // orderUpdates?: OrderStatus<Order>[];
    // twapFillsHistory?: WsUserTwapSliceFills;
    deposits?: DepositWithdrawData[] | null;
    withdraws?: DepositWithdrawData[] | null;
    // leverageUpdates?: {
    //   symbol: string;
    //   type: LeverageType;
    //   value: number;
    // };
    perpsPosition?: WebData2Response['clearinghouseState']['assetPositions'];
    hypercorePosition?: HyperliquidSpotBalance[];
  };
}) {
  return request.post<{
    message: string;
  }>('/api/record/activity', {
    data: {
      ...data,
      timestamp: Date.now(),
      isHyperliquidMainnet: !isHyperliquidTestnet(),
    },
  });
}

export interface Order {
  order_index: number;
  client_order_index: number;
  order_id: string;
  client_order_id: string;
  market_index: number;
  owner_account_index: number;
  initial_base_amount: string;
  price: string;
  nonce: number;
  remaining_base_amount: string;
  is_ask: boolean;
  base_size: number;
  base_price: number;
  filled_base_amount: string;
  filled_quote_amount: string;
  side: string;
  type: string; // "limit", "market", "take-profit"
  time_in_force: string;
  reduce_only: boolean;
  trigger_price: string;
  order_expiry: number;
  status: string; // "filled", "canceled", etc.
  trigger_status: string;
  trigger_time: number;
  parent_order_index: number;
  parent_order_id: string;
  to_trigger_order_id_0: string;
  to_trigger_order_id_1: string;
  to_cancel_order_id_0: string;
  block_height: number;
  timestamp: number; // Unix timestamp in seconds
  created_at: number;
  updated_at: number;
}

export interface Deposit {
  id: string;
  amount: string;
  timestamp: number; // Unix timestamp in milliseconds
  status: string; // "completed", "pending"
  l1_tx_hash: string;
}

export interface Withdraw {
  id: string;
  amount: string;
  timestamp: number; // Unix timestamp in milliseconds
  status: string; // "claimable", "completed"
  type: string; // "secure", "fast"
  l1_tx_hash: string;
}

export interface Transfer {
  id: string;
  amount: string;
  timestamp: number; // Unix timestamp in milliseconds
  type: string; // "Public Pool Mint", "Public Pool Burn", "Transfer"
  from_l1_address: string;
  to_l1_address: string;
  from_account_index: number;
  to_account_index: number;
  tx_hash: string;
}

export interface MarginChange {
  account_index: number;
  api_key_index: number;
  market_index: number;
  initial_margin_fraction: number; // leverage = 10000 / initial_margin_fraction
  margin_mode: number;
  expired_at: number; // Unix timestamp in milliseconds
  nonce: number;
  sig: string; // Signature
}

interface LighterActivityData {
  orders?: Order[];
  deposits?: Deposit[];
  withdraws?: Withdraw[];
  transfers?: Transfer[];
  margin_changes?: MarginChange[];
}

export function recordLighterActivity(data: {
  wallet_address: string;
  activityData: LighterActivityData;
}) {
  return request.post<{
    message: string;
  }>('/api/lighter/activities', {
    data,
  });
}

export async function fetchLighterActivities({
  accountIndex,
  l1Address,
}: {
  accountIndex: number;
  l1Address: string;
}): Promise<LighterActivityData> {
  const { auth } = await requestLighterAuth({
    accountIndex: accountIndex,
    expiresInMs: Date.now() + 10 * 60 * 1000,
  });
  const [orders, deposits, withdraws, transfers] = await Promise.all([
    lighterService.accountInactiveOrders({ account_index: accountIndex, auth }),
    lighterService.depositHistory({
      account_index: accountIndex,
      auth,
      l1_address: l1Address,
    }),
    lighterService.withdrawHistory({ account_index: accountIndex, auth }),
    lighterService.transferHistory({ account_index: accountIndex, auth }),
  ]);

  return {
    orders: orders || [],
    deposits: deposits || [],
    withdraws: withdraws || [],
    transfers: transfers || [],
    margin_changes: [], // 需要在 sendTx 时单独记录
  };
}

export async function recordLighterOrderActivity(accountIndex: number) {
  const { auth } = await requestLighterAuth({
    accountIndex: accountIndex,
    expiresInMs: Date.now() + 10 * 60 * 1000,
  });
  const orders = await lighterService.accountInactiveOrders({
    account_index: accountIndex,
    auth,
  });

  return request.post<{
    message: string;
  }>('/api/lighter/activities', {
    data: { orders },
  });
}

export async function recordLighterDepositActivity(data: {
  accountIndex: number;
  l1Address: string;
}) {
  const { auth } = await requestLighterAuth({
    accountIndex: data.accountIndex,
    expiresInMs: Date.now() + 10 * 60 * 1000,
  });
  const deposits = await lighterService.depositHistory({
    account_index: data.accountIndex,
    auth,
    l1_address: data.l1Address,
  });

  return request.post<{
    message: string;
  }>('/api/lighter/activities', {
    data: { deposits },
  });
}

export async function recordLighterWithdrawActivity(accountIndex: number) {
  const { auth } = await requestLighterAuth({
    accountIndex: accountIndex,
    expiresInMs: Date.now() + 10 * 60 * 1000,
  });
  const withdraws = await lighterService.withdrawHistory({
    account_index: accountIndex,
    auth,
  });

  return request.post<{
    message: string;
  }>('/api/lighter/activities', {
    data: { withdraws },
  });
}

export async function recordLighterTransferActivity(accountIndex: number) {
  const { auth } = await requestLighterAuth({
    accountIndex: accountIndex,
    expiresInMs: Date.now() + 10 * 60 * 1000,
  });
  const transfers = await lighterService.transferHistory({
    account_index: accountIndex,
    auth,
  });

  return request.post<{
    message: string;
  }>('/api/lighter/activities', {
    data: { transfers },
  });
}
