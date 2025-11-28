import { request } from '@/lib/request';
import { isNil, omitBy } from 'lodash-es';

export interface TokenInfoChange {
  priceChange: number;
  txns: number;
  buys: number;
  sells: number;
  volumeUsd: number;
  buyVolumeUsd: number;
  sellVolumeUsd: number;
  makers: number;
  buyers: number;
  sellers: number;
}
export interface PoolData {
  address: string;
  pairLabel: string;
  token1Mint: string;
  token2Mint: string;
  creationTime: number;
  dex: string;
  poolType: string | null;
  priceUsd: number;
  priceNative: number;
  fdvUsd: number;
  priceChange: number;
  marketCapUsd: number;
  volumeUsd: number;
  liquidityUsd: number;
  isDefault: boolean;
}
export interface TokenMetadata {
  tokenMint: string;
  name: string;
  symbol: string;
  description: string;
  imageUrl: string;
  decimals: number;
  totalSupply: number;
  circulatingSupply: number;
  chain: 'solana' | 'hyperevm' | 'hypercore';
  baseToken: string;
  pairName: string;
  holderCount: number;
  launchDex: string;
  launchDexUrl: string;
  twitter: string | null;
  telegram: string | null;
  website: string | null;
  creationTime: number;
  pairCreationTime: number;
  isTrenchToken: boolean;
  isUserSelected: boolean;
  currentPoolIndex: number;
  defaultPoolIndex: number;
  pools: PoolData[];
  currentPoolStatistic: {
    data5m: TokenInfoChange;
    data1h: TokenInfoChange;
    data6h: TokenInfoChange;
    data24h: TokenInfoChange;
  };
}
export function fetchTokenMetadata({
  tokenMint,
  ...params
}: {
  tokenMint: string;
  pool_address?: string;
  chain?: 'solana' | 'hypercore' | 'hyperevm';
  pair_name?: string;
}) {
  return request.get<TokenMetadata>(`/api/token/info/${tokenMint}`, {
    params: omitBy(params, (value) => isNil(value) || value === ''),
  });
}

export interface TokenHolders {
  totalHolders: number;
}

export function fetchTokenHolders(tokenMint: string) {
  return request.get<TokenHolders>(
    `https://api.rugcheck.xyz/v1/tokens/${tokenMint}/report`,
  );
}

export interface MemeTokenScanInfo {
  tokenMint: string;
  holders: number;
  insiders: number;
  snipers: number;
  bot: number;
  devHolding: number;
  top10Holding: number;
  insiderHolding: number;
  sniperHolding: number;
  isFreezable: boolean;
  isMintable: boolean;
  isMutable: boolean;
  lpBurned: number;
}
export function fetchMemeTokenScanInfo(tokenMint: string) {
  return request.get<MemeTokenScanInfo>(`/api/token/meme-scan/${tokenMint}`);
}

interface Price {
  delta: number;
  usd_price: number;
}

interface TokenPrice {
  price_15m: Price;
  price_30m: Price;
  price_4h: Price;
  price_24h: Price;
}
export function fetchTokenPrice({
  tokenMint,
  chain,
  pair_name,
}: {
  tokenMint: string;
  chain: string;
  pair_name?: string;
}) {
  return request.get<TokenPrice>(`/api/token/prices/${tokenMint}`, {
    params: { chain, ...(pair_name && { pair_name }) },
  });
}

export interface TokenPnLShareInfo {
  tokenMint: string;
  name: string;
  symbol: string;
  imageUrl: string;
  pnlUsd: number;
  pnlPercentage: number;
}
export function fetchTokenPnLShareInfo(params: {
  wallet_address: string;
  token_mint: string;
}) {
  return request.get<TokenPnLShareInfo>(`/api/pnl/share`, {
    params,
  });
}

export interface CandleData {
  chain: 'Solana';
  close_timestamp_seconds: number;
  interval: string;
  native_token_usd_price: number;
  open_timestamp_seconds: number;
  pool_address: string;
  txns: number;
  // usd_close_market_cap: number;
  // usd_close_price: number;
  // usd_high_market_cap: number;
  // usd_high_price: number;
  // usd_low_market_cap: number;
  // usd_low_price: number;
  // usd_open_market_cap: number;
  // usd_open_price: number;
  // usd_volume: number;

  T: number;
  c: number;
  h: number;
  i: string;
  l: number;
  n: number;
  o: number;
  s: string;
  t: number;
  v: number;
}
export function fetchCandleData(params: {
  pool_address: string;
  interval: string;
  start_in_millis?: number;
  end_in_millis: number;
  chain: 'solana' | 'hyperevm' | 'hypercore';
}) {
  return request.get<{
    data: CandleData[];
    hasMore: boolean;
  }>(`/api/candle/snapshot/v1`, {
    params,
  });
}

export interface DepthData {
  priceUsd: number;
  priceNative: number;
  marketCapUsd: number;
  marketCapNative: number;
  liquidityUsd: number;
}
export function fetchDepthData(params: { pool_address: string }) {
  return request.get<{ data: DepthData[] }>(
    `/api/depth/${params.pool_address}`,
    {
      params,
    },
  );
}

export interface TradeAverageLine {
  average_buy_price: number;
  average_sell_price: number;
  average_buy_price_sol: number;
  average_sell_price_sol: number;
  buy_volume_weighted_price: number;
  sell_volume_weighted_price: number;
  buy_volume_weighted_price_sol: number;
  sell_volume_weighted_price_sol: number;
  total_buy_volume_usd: number;
  total_sell_volume_usd: number;
  market_cap_usd: number;
  market_cap_sol: number;
  buy_trade_count: number;
  sell_trade_count: number;
}

export interface TradeIndicators {
  pills: Array<{
    timestamp: number;
    price_usd: number;
    volume_usd: number;
    action:
      | 'buy'
      | 'sell'
      | 'open_long'
      | 'close_long'
      | 'open_short'
      | 'close_short';
    tx_signature: string;
  }>;
  metadata: { total_trades: number };
}

export interface UserIndicators {
  pills: Array<{
    timestamp: number;
    price_usd: number;
    amount_usd: number;
    trade_type: 'buy' | 'sell';
    tx_signature: string;
  }>;
  trend_lines: TradeAverageLine;
  metadata: { total_trades: number };
}

export function fetchTradeIndicators(params: {
  wallet_address: string;
  token_mint: string;
  start_time: number;
  end_time: number;
  pool_address?: string;
  chain?: 'solana' | 'hypercore' | 'hyperevm';
  type?: 'spot' | 'perp';
}) {
  return request.get<TradeIndicators>(`/api/chart/trade-indicators`, {
    params,
  });
}

export function fetchUserIndicators(params: {
  wallet_address: string;
  token_mint: string;
  start_time: number;
  end_time: number;
  pool_address?: string;
  chain?: 'solana' | 'hypercore' | 'hyperevm';
}) {
  return request.get<UserIndicators>(`/api/chart/user-indicators`, {
    params,
  });
}

export function fetchTradeAverageLine(params: {
  wallet_address: string;
  token_mint: string;
  pool_address?: string;
  chain?: 'solana' | 'hypercore' | 'hyperevm';
}) {
  return request.get<{ trend_lines: TradeAverageLine | null }>(
    `/api/chart/trend-lines`,
    {
      params,
    },
  );
}

export async function fetchSpotOrderbookData(assetId: string): Promise<{
  asks: {
    n: number;
    px: number;
    sz: number;
  }[];
  bids: {
    n: number;
    px: number;
    sz: number;
  }[];
}> {
  const result = await request.get<{
    books: {
      n: number;
      px: number;
      sz: number;
    }[][];
    updated_at_millis: number;
  }>(`/api/spot/books/${assetId}`);
  return {
    bids: result.books[0] ?? [],
    asks: result.books[1] ?? [],
  };
}
