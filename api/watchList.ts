import { request } from '@/lib/request';

export interface WatchListToken {
  add_time: number;
  address: string;
  name: string;
  symbol: string;
  image_url: string;
  chain: string;
  pair_name: string;
  twitter: string;
  telegram: string;
  website: string;
  price: number;
  price_change_24h: number;
  volume_24h: number;
  market_cap: number;
  liquidity: number;
}
export interface WatchListPool {
  add_time: number;
  address: string;
  token_mint: string;
  name: string;
  symbol: string;
  image_url: string;
  chain: string;
  base_symbol: string;
  dex: string;
  pool_type: string;
  price: number;
  price_change_24h: number;
  volume_24h: number;
  market_cap: number;
  liquidity: number;
}
export interface WatchListPerps {
  add_time: number;
  coin: string;
}

export enum WatchListType {
  SolanaToken = 'SolanaToken',
  SolanaPool = 'SolanaPool',
  HypercoreToken = 'HypercoreToken',
  HyperevmToken = 'HyperevmToken',
  HyperliquidPerps = 'HyperliquidPerps',
}
export function requestUpdateWatchList(data: {
  wallet_address: string;
  account_type?: 'main' | 'hyper';
  is_add: boolean;
  watch_type: WatchListType;
  watch_id: string;
}) {
  return request.post('/api/watchlist', {
    data,
  });
}

export function fetchWatchList(data: {
  wallet_address: string;
  account_type?: 'main' | 'hyper';
}) {
  return request.get<{
    tokens: WatchListToken[];
    pools: WatchListPool[];
    perps: WatchListPerps[];
  }>('/api/watchlist', {
    params: data,
  });
}
