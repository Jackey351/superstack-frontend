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
