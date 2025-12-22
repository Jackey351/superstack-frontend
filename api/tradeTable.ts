import { request } from '@/lib/request';

export enum TradeType {
  ALL = '',
  DEV = 'dev',
  SNIPERS = 'snipers',
}
export enum MakerType {
  Plankton = 'Plankton',
  Fish = 'Fish',
  Shrimp = 'Shrimp',
  Dolphin = 'Dolphin',
  Whale = 'Whale',
}
export interface TradeBook {
  txSig: string;
  maker: string;
  makerType: MakerType;
  isBuy: boolean;
  tokenUiAmount: number;
  baseUiAmount: number;
  usd: number;
  solAmount: number;
  baseTokenSymbol: string;
  priceUsd: number;
  priceNative: number;
  marketCapUsd: number;
  timestamp: number;
}
export function fetchTrades({
  tokenMint,
  ...params
}: {
  tokenMint: string;
  pool_address: string;
  maker_type?: TradeType;
  min_usd_amount?: number;
  max_usd_amount?: number;
  maker_address?: string;
}) {
  const paramObj: {
    pool_address: string;
    maker_type?: TradeType;
    min_usd_amount?: number;
    max_usd_amount?: number;
    maker_address?: string;
  } = { pool_address: params.pool_address };

  if (params.maker_type) {
    paramObj.maker_type = params.maker_type;
  }
  if (params.min_usd_amount && params.min_usd_amount > 0) {
    paramObj.min_usd_amount = params.min_usd_amount;
  }
  if (!!params.max_usd_amount && params.max_usd_amount > 0) {
    paramObj.max_usd_amount = params.max_usd_amount;
  }
  if (!!params.maker_address) {
    paramObj.maker_address = params.maker_address;
  }

  return request.get<TradeBook[]>(`/api/token/trades/${tokenMint}`, {
    params: paramObj,
  });
}

export interface TokenMeta {
  name: string;
  symbol: string;
  decimals: number;
  image_url: string;
  chain: 'Solana';
  dex: 'pumpfun' | 'pumpswap';
}
export interface Position {
  metadata: {
    tokenMint: string;
    symbol: string;
    imageUrl: string;
    decimals: number;
    dex: string;
  };
  amountInNative: number;
  amountInUsd: number;
  boughtInNative: number;
  boughtInUsd: number;
  soldInNative: number;
  soldInUsd: number;
  pnlInUsd: number;
  pnlPercentage: number;
  entryPriceInUSD: number;
  sellInitialsInNative: number;
  sellInitialsInUsd: number;
  currentPriceInUSD: number;
  currentPriceInNative: number;
  currentMarketCapInUsd: number;
  currentMarketCapInNative: number;
}

export interface TokenPositionData {
  total_invested_usd: number;
  total_invested_amount: number;
  total_invested_ui_amount: number;
  total_sold_amount: number;
  total_sold_ui_amount: number;
  total_sold_usd: number;
  total_remaining_usd: number;
  total_remaining_amount: number;
  total_remaining_ui_amount: number;
  total_pnl_usd: number;
  total_pnl_percentage: number;
}
export function fetchPositions(params: {
  wallet_address: string;
  token_mint?: string;
}) {
  return request.get<Position[]>('/api/positions', {
    params,
  });
}

export interface OpenOrder {
  order_id: string;
  wallet_address: string;
  token_mint: string;
  base_mint: string;
  timestamp: number;
  pair_label: string;
  order_type: 'Limit';
  side: 'Buy' | 'Sell';
  price: number;
  token_amount: number;
  token_ui_amount: number;
  base_amount: number;
  base_ui_amount: number;
  filled: number; // filled percentage, 1.0 means 100%
  token_metadata: TokenMeta;
  marketCapInUsd: number;
}
export function fetchOpenOrders(params: {
  wallet_address: string;
  token_mint?: string;
}) {
  return request.get<OpenOrder[]>('/api/open-orders', {
    params,
  });
}

export interface OrderHistory {
  order_id: string;
  wallet_address: string;
  token_mint: string;
  base_mint: string;
  timestamp: number;
  pair_label: string;
  order_type: 'Limit' | 'Market';
  side: 'Buy' | 'Sell';
  price: number;
  token_amount: number;
  token_ui_amount: number;
  base_amount: number;
  base_ui_amount: number;
  filled: number; // filled percentage, 1.0 means 100%
  status: 'Filled' | 'Cancelled' | 'Failed' | 'Expired';
  token_metadata: TokenMeta;
  marketCapInUsd: number;
}
export async function fetchOrderHistory(params: {
  wallet_address: string;
  token_mint?: string;
}) {
  let page = 0;
  const data: OrderHistory[] = [];
  let hasMoreData = true;
  while (hasMoreData) {
    const response = await request.get<OrderHistory[]>('/api/order-history', {
      params: {
        wallet_address: params.wallet_address,
        token_mint: params.token_mint,
        limit: 100,
        offset: page * 100,
      },
    });
    data.push(...response);
    hasMoreData = response.length > 0;
    page++;
  }

  return data;
}

export interface TradeHistory {
  wallet_address: string;
  token_mint: string;
  base_mint: string;
  timestamp: number;
  pair_label: string;
  trade_type: 'Limit';
  side: 'Buy' | 'Sell';
  price: number;
  token_amount: number;
  token_ui_amount: number;
  base_amount: number;
  base_ui_amount: number;
  fee_ui_amount: number; // sol decimals, 0.01 means 0.01 sol
  token_metadata: TokenMeta;
  marketCapInUsd: number;
  pnlInUsd: number;
  pnlPercentage: number;
}
export async function fetchTradeHistory(params: {
  wallet_address: string;
  token_mint?: string;
}) {
  let page = 0;
  const data: TradeHistory[] = [];
  let hasMoreData = true;
  while (hasMoreData) {
    const response = await request.get<TradeHistory[]>('/api/trade-history', {
      params: {
        wallet_address: params.wallet_address,
        token_mint: params.token_mint,
        limit: 100,
        offset: page * 100,
      },
    });
    data.push(...response);
    hasMoreData = response.length > 0;
    page++;
  }

  return data;
}

export interface PositionHistory {
  wallet_address: string;
  token_mint: string;
  token_metadata: TokenMeta;
  bought_amount: number;
  bought_uiAmount: number;
  sold_amount: number;
  sold_uiAmount: number;
  cost_usd: number;
  earnings_usd: number;
  pnl_usd: number;
  pnl_percentage: number;
  buy_operations: Array<{
    is_buy: boolean;
    token_amount: number;
    base_amount: number;
    base_mint: string;
    base_uiAmount: number;
    tx_sig: string;
    timestamp: number;
  }>;
  sell_operations: Array<{
    is_buy: boolean;
    token_amount: number;
    base_amount: number;
    base_mint: string;
    base_uiAmount: number;
    tx_sig: string;
    timestamp: number;
  }>;
  open_time: number;
  close_time: number;
}
export async function fetchPositionHistory(params: {
  wallet_address: string;
  limit?: number;
  offset?: number;
  sort_by?: 'open_time' | 'close_time' | 'pnl' | 'pnl_percentage';
}) {
  let page = 0;
  const data: PositionHistory[] = [];
  let hasMoreData = true;
  while (hasMoreData) {
    const response = await request.get<PositionHistory[]>(
      '/api/position-history',
      {
        params: {
          wallet_address: params.wallet_address,
          limit: 100,
          offset: page * 100,
        },
      },
    );
    data.push(...response);
    hasMoreData = response.length > 0;
    page++;
  }

  return data;
}

export interface Holder {
  maker: string;
  makerType: MakerType;
  baseBalance: number;
  boughtUiAmount: number;
  boughtUsd: number;
  boughtTxCount: number;
  soldUiAmount: number;
  soldUsd: number;
  soldTxCount: number;
  remainingUiAmount: number;
  remainingUsd: number;
  remainingPercentage: number;
  pnlUsd: number;
}
export interface HolderData {
  totalHolders: number;
  holders: Holder[];
}
export function fetchHolders(params: { token_address: string }) {
  return request.get<HolderData>(`/api/token/holders/${params.token_address}`);
}

export function fetchTopTraders(params: { token_address: string }) {
  return request.get<Holder[]>(
    `/api/token/top-traders/${params.token_address}`,
  );
}

export interface PerpsLeaderboard {
  account_value: number;
  entry_px: number;
  funding: number;
  is_long: boolean;
  leverage: {
    type: 'cross' | 'isolated';
    value: number;
  };
  ntl: number;
  perp_name: string;
  size: number;
  timestamp_millis: number;
  user_addr: string;
  liq_px: number;
}

export function fetchPerpsLeaderboard(params: { perp_id: string }) {
  return request.get<PerpsLeaderboard[]>(
    `/api/perps/leaderboard/${params.perp_id}`,
  );
}

export interface PerpsHolder {
  perp_exchange: string;
  perp_id: string;
  user_addr: string;
  ntl: number;
  is_long: boolean;
  entry_px: number;
  liq_px: number;
  size: number;
  funding: number;
  account_value: number;
  update_timestamp: number;
}

export function fetchPerpsHolders(perpId: string) {
  return request.get<{ holders: PerpsHolder[]; total: number }>(
    `/api/perps/holders/hyperliquid/${perpId}`,
  );
}
