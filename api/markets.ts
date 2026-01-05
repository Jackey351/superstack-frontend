import { request } from '@/lib/request';
import { isNil, omitBy } from 'lodash-es';

export enum FilterPeriod {
  M5 = '5m',
  H1 = '1h',
  H6 = '6h',
  H24 = '24h',
  D3 = '3d',
  D7 = '7d',
  All = 'All',
}
export enum FilterTrend {
  Top = 'Top',
  Trending = 'Trending',
  New = 'New',
  Popular = 'Popular',
  Gainers = 'Gainers',
  Losers = 'Losers',
}

export interface SpotData {
  tokenMint: string;
  name: string;
  pairName: string;
  symbol: string;
  imageUrl: string;
  decimals: number;
  chain: string;
  dex: string;
  dexUrl: string;
  baseToken: string;
  twitter: string | null;
  telegram: string | null;
  website: string | null;
  priceUsd: number;
  priceBase: number;
  marketCapUsd: number;
  fdvUsd: number;
  volumeUsd: number;
  liquidityUsd: number;
  priceChange: number;
  priceChange24h: number; // only for search api

  buyTxns: number;
  buyTxnsChange: number;
  buyVolumeUsd: number;
  liquidityChange: number;
  makersChange: number;
  makersCount: number;
  marketCapChange: number;
  poolAddress: string;
  poolDex: string;
  sellTxns: number;
  sellTxnsChange: number;
  sellVolumeUsd: number;
  totalTxns: number;
  txnsChange: number;
  volumeChange: number;
  categories: string[];
}

export enum SpotTimeframe {
  M15 = '15m',
  M30 = '30m',
  H1 = '1h',
  H4 = '4h',
  H24 = '24h',
  D7 = '7d',
}

export function fetchSpotsData(params: {
  limit?: number;
  offset?: number;
  chain?: string;
  time?: SpotTimeframe | FilterPeriod;
  trend?: FilterTrend;
  market_cap_min?: string | number;
  market_cap_max?: string | number;
  fdv_min?: string | number;
  fdv_max?: string | number;
  liquidity_min?: string | number;
  liquidity_max?: string | number;
  volume_min?: string | number;
  volume_max?: string | number;
  txns_min?: string | number;
  txns_max?: string | number;
  buys_min?: string | number;
  buys_max?: string | number;
  sells_min?: string | number;
  sells_max?: string | number;
  change_min?: string | number;
  change_max?: string | number;
  makers_min?: string | number;
  makers_max?: string | number;
}) {
  return request.get<SpotData[]>('/api/markets/tokens', {
    params: omitBy(params, (v) => isNil(v) || v === ''),
  });
}

export function fetchSpotsTrendData(params: {
  limit?: number;
  offset?: number;
  chain?: string;
  time?: SpotTimeframe | FilterPeriod;
}) {
  return request.get<{
    tokens: {
      chain?: string;
      imageUrl?: string;
      liquidity?: number;
      liquidityChange24h?: number;
      marketCap?: number;
      marketCapChange24h?: number;
      name?: string;
      pairName?: string;
      poolAddress?: string | null;
      price?: number;
      priceChange24h?: number;
      symbol?: string;
      telegram?: string | null;
      tokenMint?: string;
      twitter?: string | null;
      volume24h?: number;
      volumeChange24h?: number;
      website?: string | null;
    }[];
    pools: SearchPoolsData[];
  }>('/api/markets/trend', {
    params: omitBy(params, (v) => isNil(v) || v === ''),
  });
}

export interface SearchPoolsData {
  creationTime: number;
  tokenMint: string;
  address: string | undefined;
  name: string;
  symbol: string;
  imageUrl: string | null;
  chain: string;
  baseSymbol: string;
  dex: string;
  poolType: string | null;
  price: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: number;
  liquidity: number;
}
export interface SearchSpotData {
  tokenMint: string;
  name: string;
  pairName: string;
  symbol: string;
  imageUrl: string;
  chain: string;
  twitter: string | null;
  telegram: string | null;
  website: string | null;
  price: number;
  marketCap: number;
  marketCapChange: number;
  liquidity: number;
  liquidityChange: number;
  priceChange24h: number;
  volume24h: number;
  volumeChange: number;
  categories?: string[];
}
export function searchSpotsData(
  params: { context?: string; chain?: string },
  signal?: AbortSignal,
) {
  return request.get<{
    tokens: SearchSpotData[];
    pools: SearchPoolsData[];
  }>(`/api/markets/search`, {
    params,
    signal,
  });
}

export interface FilterSupportedChain {
  chain: string;
}
export function getFilterSupportedChains() {
  return new Promise<FilterSupportedChain[]>((resolve) => {
    resolve([
      {
        chain: 'solana',
      },
      {
        chain: 'hypercore',
      },
      {
        chain: 'hyperevm',
      },
    ]);
  });
}
