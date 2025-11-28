import { request } from '@/lib/request';
import { isNil } from 'lodash-es';
import { omitBy } from 'lodash-es';

export interface TrenchData {
  tokenMint: string;
  name: string;
  symbol: string;
  imageUrl: string;
  chain: string;
  dex: string;
  dexUrl: string;
  bondingCurveProgress: number;
  twitter: string | null;
  telegram: string | null;
  website: string | null;
  priceUsd: number;
  priceBase: number;
  marketCapUsd: number;
  volumeUsd: number;
  holders: number;
  top10Holding: number;
  devHolding: number;
  devSold: number;
  snipers: number;
  sniperHolding: number;
  creationTime: number;
}
export interface TrenchDataParams {
  limit: number;
  offset?: number;
  mode: 'NewPairs' | 'FinalStretch' | 'Migrated';
  chains?: string;
  dexes?: string;
  has_social?: boolean;
  has_twitter?: boolean;
  has_telegram?: boolean;
  has_website?: boolean;
  bonding_curve_min?: number;
  bonding_curve_max?: number;
  creation_time_min?: number;
  creation_time_max?: number;
  dev_holding_min?: number;
  dev_holding_max?: number;
  top10_holding_min?: number;
  top10_holding_max?: number;
  holders_min?: number;
  holders_max?: number;
  snipers_min?: number;
  snipers_max?: number;
  insiders_min?: number;
  insiders_max?: number;
  bot_min?: number;
  bot_max?: number;
  market_cap_min?: number;
  market_cap_max?: number;
  fdv_min?: number;
  fdv_max?: number;
  liquidity_min?: number;
  liquidity_max?: number;
  volume_min?: number;
  volume_max?: number;
  txns_min?: number;
  txns_max?: number;
  buys_min?: number;
  buys_max?: number;
  sells_min?: number;
  sells_max?: number;
  change_min?: number;
  change_max?: number;
}
export function fetchTrenchData(params: TrenchDataParams) {
  return request.get<TrenchData[]>('/api/trench/tokens', {
    params: omitBy(params, (v) => isNil(v) || v === ''),
  });
}
