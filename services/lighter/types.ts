export interface MarketConfig {
  market_margin_mode: number;
  insurance_fund_account_index: number;
  liquidation_mode: number;
  force_reduce_only: boolean;
  trading_hours: string;
}

export interface OrderBookDetail {
  closeout_margin_fraction: number;
  daily_base_token_volume: number;
  daily_chart: Record<string, unknown>;
  daily_price_change: number;
  daily_price_high: number;
  daily_price_low: number;
  daily_quote_token_volume: number;
  daily_trades_count: number;
  default_initial_margin_fraction: number;
  last_trade_price: number;
  liquidation_fee: string;
  maintenance_margin_fraction: number;
  maker_fee: string;
  market_config: MarketConfig;
  market_id: number;
  min_base_amount: string;
  min_initial_margin_fraction: number;
  min_quote_amount: string;
  open_interest: number;
  order_quote_limit: string;
  price_decimals: number;
  quote_multiplier: number;
  size_decimals: number;
  status: string;
  supported_price_decimals: number;
  supported_quote_decimals: number;
  supported_size_decimals: number;
  symbol: string;
  taker_fee: string;
}

export interface CreateIntentAddressParams {
  chain_id: number | string;
  from_addr: string;
  amount: number | string;
  is_external_deposit?: boolean;
}

export interface BridgeStatus {
  id: number;
  version: number;
  source: string;
  source_chain_id: string;
  fast_bridge_tx_hash: string;
  batch_claim_tx_hash: string;
  cctp_burn_tx_hash: string;
  amount: string;
  intent_address: string;
  status: string;
  step: string;
  description: string;
  created_at: number;
  updated_at: number;
  is_external_deposit: boolean;
}

export interface PoolInfo {
  status: number;
  operator_fee: string;
  min_operator_share_rate: string;
  total_shares: number;
  annual_percentage_yield: number;
  daily_returns: { timestamp: number; daily_return: number }[];
  operator_shares: number;
  share_prices: { timestamp: number; share_price: number }[];
}

export interface AccountInfo {
  code: number;
  account_type: number;
  index: number;
  l1_address: string;
  cancel_all_time: number;
  total_order_count: number;
  total_isolated_order_count: number;
  pending_order_count: number;
  available_balance: string;
  status: number;
  collateral: string;
  account_index: number;
  name: string;
  description: string;
  can_invite: true;
  referral_points_percentage: string;
  positions: LighterPosition[];
  total_asset_value: string;
  cross_asset_value: string;
  shares: LighterPoolShare[];
  pool_info?: PoolInfo;
}

export interface AccountMetadata {
  account_index: number;
  name: string;
  description: string;
  can_invite: boolean;
  referral_points_percentage: string;
}

export interface LighterPerpsMarketStats {
  market_id: number;
  index_price: string;
  mark_price: string;
  open_interest: string;
  open_interest_limit: string;
  funding_clamp_small: string;
  funding_clamp_big: string;
  last_trade_price: string;
  current_funding_rate: string;
  funding_rate: string;
  funding_timestamp: number;
  daily_base_token_volume: number;
  daily_quote_token_volume: number;
  daily_price_low: number;
  daily_price_high: number;
  daily_price_change: number;
}

export interface LighterOrderBookLevel {
  price: number;
  size: number;
}

export interface LighterOrderBook {
  asks: LighterOrderBookLevel[];
  bids: LighterOrderBookLevel[];
}

export interface LighterTrade {
  trade_id: number;
  tx_hash: string;
  type: string;
  market_id: number;
  size: string;
  price: string;
  usd_amount: string;
  ask_id: number;
  bid_id: number;
  ask_client_id: number;
  bid_client_id: number;
  ask_account_id: number;
  bid_account_id: number;
  is_maker_ask: boolean;
  block_height: number;
  timestamp: number;
  taker_position_size_before: string;
  taker_entry_quote_before: string;
  taker_initial_margin_fraction_before: number;
  maker_position_size_before: string;
  maker_entry_quote_before: string;
  maker_initial_margin_fraction_before: number;
}
export enum LighterMarginMode {
  CROSS = 0,
  ISOLATED = 1,
}

export interface LighterPosition {
  market_id: number;
  symbol: string;
  initial_margin_fraction: string;
  open_order_count: number;
  pending_order_count: number;
  position_tied_order_count: number;
  sign: number;
  position: string;
  avg_entry_price: string;
  position_value: string;
  unrealized_pnl: string;
  liquidation_price: string | undefined;
  margin_mode: LighterMarginMode;
  allocated_margin: string;
  total_funding_paid_out: number | undefined;
}

export interface LighterOrder {
  filled_base_amount: string;
  filled_quote_amount: string;
  initial_base_amount: string;
  remaining_base_amount: number;
  is_ask: boolean;
  market_index: number;
  nonce: number;
  owner_account_index: number;
  price: string;
  reduce_only: boolean;
  trigger_price: string;
  order_expiry: number;
  order_id: string;
  parent_order_id: string;
  trigger_status: string;
  status: string;
  created_at: number;
  updated_at: number;
  type: string;
  time_in_force: string;
}

export interface LighterFunding {
  timestamp: number;
  market_id: number;
  funding_id: number;
  change: string;
  rate: string;
  position_size: string;
  position_side: 'long' | 'short';
}

export interface LighterPoolShare {
  public_pool_index: number;
  shares_amount: number;
  entry_usdc: number;
}

export interface LighterAccountData {
  trades?: Record<string, LighterTrade[]>;
  weeklyVolume?: number;
  monthlyVolume?: number;
  totalVolume?: number;
  dailyVolume?: number;
  positions?: Record<string, LighterPosition>;
  shares?: LighterPoolShare[];
  activeOrders?: Record<string, LighterOrder[]>;
  inactiveOrders?: Record<string, LighterOrder[]>;
  assetBalances?: Record<string, unknown>;
  poolInfo?: unknown;
  portfolioStats?: {
    collateral: string;
    portfolio_value: string;
    leverage: string;
    available_balance: string;
    margin_usage: string;
    buying_power: string;
    cross_stats: {
      collateral: string;
      portfolio_value: string;
      leverage: string;
      available_balance: string;
      margin_usage: string;
      buying_power: string;
    };
    total_stats: {
      collateral: string;
      portfolio_value: string;
      leverage: string;
      available_balance: string;
      margin_usage: string;
      buying_power: string;
    };
  };
}

export enum LighterAccountType {
  MAIN = 1,
  SUB = 2,
  PUBLIC = 3,
  LIGHTER_PUBLIC = 4,
}
