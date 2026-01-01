import { request } from '@/lib/request';
import { TradingViewBar } from '@/services/hyperliquid';

export interface PerpSocials {
  telegram?: string;
  website?: string;
  x?: string;
}

export enum Network {
  Ethereum = 'Ethereum',
  BNB = 'BNB',
  Solana = 'Solana',
  Toncoin = 'Toncoin',
  Hyperliquid = 'Hyperliquid',
  Sui = 'Sui',
  Avalanche = 'Avalanche',
  HuobiToken = 'Huobi Token',
  Bittensor = 'Bittensor',
  Aptos = 'Aptos',
  Arbitrum = 'Arbitrum',
  Algorand = 'Algorand',
  Sei = 'Sei',
  Osmosis = 'Osmosis',
  Optimism = 'Optimism',
  Base = 'Base',
  ZKsync = 'ZKsync',
  Neo = 'Neo',
  Bitcoin = 'Bitcoin',
  Celo = 'Celo',
  Blast = 'Blast',
  MantaNetwork = 'Manta Network',
  Scroll = 'Scroll',
}

export interface PerpInfo {
  perp_exchange: string;
  perp_id: string;
  is_native_token: boolean;
  network: Network | null;
  address: string | null;
  name: string;
  symbol: string;
  socials: PerpSocials;
  total_supply: string | null;
  circulating_supply: string | null;
  update_timestamp_millis: number;
  image_url?: string;
}

export interface PerpState {
  max_leverage: number;
  sz_decimals: number;
  updated_at_millis: number;
  perp_id: string;
  perp_exchange: string;
  only_isolated: boolean;
  funding: string;
  open_interest: string;
  premium: string;
  oracle_px: string;
  day_base_vlm: string;
  day_ntl_vlm: string;
  mark_px: string;
  mid_px: string | null;
  prev_day_px: string;
  market_cap: string;
  liquidity: string;
  fdv: string;
}

export interface StateSeriesData {
  mark_px: string;
  market_cap: string;
  funding: string;
  open_interest: string;
  long_ntl: string;
  short_ntl: string;
  long_traders: number;
  short_traders: number;

  open_interest_usd: string;
  total_ntl: string;
  ls_ratio: string;
  oi_coverage: string;

  liquidity: string;
  volume: string;
  long_entry: string;
  short_entry: string;
  long_pnl: string;
  short_pnl: string;
  long_liq_dist: string;
  short_liq_dist: string;
}

export interface ExtaStateData {
  long_entry: string;
  long_liq_dist: string;
  long_ntl: string;
  long_pnl: string;
  long_sz: string;
  long_traders: number;
  perp_id: string;
  short_entry: string;
  short_liq_dist: string;
  short_ntl: string;
  short_pnl: string;
  short_sz: string;
  short_traders: number;
  updated_at_millis: number;
  total_ntl: string;
  majority_side: 'long' | 'short';
}

// 30m, 1h, 4h, 24h, 7d
export enum PerpsTimeframe {
  M15 = '15m',
  M30 = '30m',
  H1 = '1h',
  H4 = '4h',
  H24 = '24h',
  D7 = '7d',
}

export interface PerpDetail {
  info: PerpInfo;
  state: PerpState;
  categorys: Record<PerpCategories, boolean>;
  state_series?: StateSeriesData;
  extra_state: ExtaStateData;
  extra_state_full: ExtaStateData;
  timeframe_values: {
    volume: string;
  };
}

// Raw response from API (before transformation)
export interface RawPerpState {
  perp_exchange: string;
  perp_id: string;
  max_leverage: number;
  only_isolated: boolean;
  sz_decimals: number;
  funding: number;
  open_interest: number;
  premium: string;
  oracle_px: number;
  day_base_vlm: number;
  day_ntl_vlm: number;
  mark_px: number;
  mid_px: number;
  prev_day_px: number;
  market_cap: number;
  liquidity: number;
  fdv: number;
  updated_at_millis: number;
}

export interface RawPerpExtraState {
  long_entry: number;
  long_liq_dist: number;
  long_ntl: number;
  long_pnl: number;
  long_sz: number;
  long_traders: number;
  perp_id: string;
  short_entry: number;
  short_liq_dist: number;
  short_ntl: number;
  short_pnl: number;
  short_sz: number;
  short_traders: number;
  updated_at_millis: number;
}

export interface RawStateSeries {
  funding: number;
  liquidity: number;
  long_entry: number;
  long_ntl: number;
  long_pnl: number;
  long_traders: number;
  mark_px: number;
  market_cap: number;
  open_interest: number;
  short_entry: number;
  short_ntl: number;
  short_pnl: number;
  short_traders: number;
  volume: number;
  long_liq_dist: number;
  short_liq_dist: number;
}

export interface RawPerpData {
  info: PerpInfo;
  state: RawPerpState;
  categories: PerpCategories[];
  state_series?: RawStateSeries;
  extra_state: RawPerpExtraState;
  extra_state_full: RawPerpExtraState;
  timeframe_values: {
    volume: number;
  };
}

export interface RawPerpsResponse {
  perps: RawPerpData[];
  total: number;
}

export interface PerpsResponse {
  perps: PerpDetail[];
  total: number;
}

export type PerpId = string;
export type PerpExchange = 'hyperliquid' | 'lighter';
export type NetworkType = 'Ethereum' | 'Solana' | null;

export enum SupportedNetworks {
  ETHEREUM = 'Ethereum',
  SOLANA = 'Solana',
}

export enum PerpExchanges {
  HYPERLIQUID = 'Hyperliquid',
}

export enum PerpCategories {
  ALL = 'all',
  AI = 'ai',
  LAYER1 = 'layer1',
  LAYER2 = 'layer2',
  DEFI = 'defi',
  GAMING = 'gaming',
  MEME = 'meme',
  STOCKS = 'stocks',
  COMMODITIES = 'commodities',
  FOREX = 'forex',
}

export enum PerpSortBy {
  VOLUME_24H = '24h_volume',
  FUNDING = 'funding',
  OPEN_INTEREST = 'open_interest',
  MARK_PX = 'mark_px',
  MARKET_CAP = 'market_cap',
}

export interface FetchPerpsParams {
  limit?: number; // default 300, max 1000
  offset?: number; // default 0
  volume_min?: number;
  volume_max?: number;
  funding_min?: number;
  funding_max?: number;
  open_interest_min?: number;
  open_interest_max?: number;
  timeframe?: PerpsTimeframe;
  category?: string;
  sort_by?: PerpSortBy;
  sort_desc?: boolean; // default true
  exchange?: PerpExchange;
}

// Helper function to safely convert number to string
function safeNumberToString(value: number): string {
  if (value === undefined || value === null || typeof value === 'string') {
    return value;
  }
  return String(value);
}

// Helper function to convert RawStateSeriesData to StateSeriesData
function convertStateSeriesData(
  data: RawStateSeries | undefined,
): StateSeriesData | undefined {
  if (!data) return undefined;
  const openInterestUsd = Number(data.open_interest) * Number(data.mark_px);
  const total_ntl = Number(data.long_ntl) + Number(data.short_ntl);
  return {
    mark_px: safeNumberToString(data.mark_px),
    market_cap: safeNumberToString(data.market_cap),
    funding: safeNumberToString(data.funding),
    open_interest: safeNumberToString(data.open_interest),
    long_ntl: safeNumberToString(data.long_ntl),
    short_ntl: safeNumberToString(data.short_ntl),
    long_traders: data.long_traders,
    short_traders: data.short_traders,

    open_interest_usd: safeNumberToString(openInterestUsd),
    total_ntl: safeNumberToString(total_ntl),
    ls_ratio: safeNumberToString(Number(data.long_ntl) / Number(total_ntl)),
    oi_coverage: safeNumberToString(total_ntl / openInterestUsd),

    liquidity: safeNumberToString(data.liquidity),
    volume: safeNumberToString(data.volume),
    long_entry: safeNumberToString(data.long_entry),
    short_entry: safeNumberToString(data.short_entry),
    long_pnl: safeNumberToString(data.long_pnl),
    short_pnl: safeNumberToString(data.short_pnl),
    long_liq_dist: safeNumberToString(data.long_liq_dist),
    short_liq_dist: safeNumberToString(data.short_liq_dist),
  };
}

function convertExtraStateData(
  perp: RawPerpData,
  key: 'extra_state' | 'extra_state_full',
): ExtaStateData {
  return {
    ...perp[key],
    long_entry: safeNumberToString(perp[key]?.long_entry),
    long_ntl: safeNumberToString(perp[key]?.long_ntl),
    long_traders: perp[key]?.long_traders,
    short_entry: safeNumberToString(perp[key]?.short_entry),
    short_ntl: safeNumberToString(perp[key]?.short_ntl),
    short_traders: perp[key]?.short_traders,
    total_ntl: safeNumberToString(
      Number(perp[key]?.long_ntl) + Number(perp[key]?.short_ntl),
    ),
    majority_side:
      Number(perp[key]?.long_ntl) > Number(perp[key]?.short_ntl)
        ? 'long'
        : 'short',
    long_pnl: safeNumberToString(perp[key]?.long_pnl),
    short_pnl: safeNumberToString(perp[key]?.short_pnl),
    long_liq_dist: safeNumberToString(perp[key]?.long_liq_dist),
    short_liq_dist: safeNumberToString(perp[key]?.short_liq_dist),
    long_sz: safeNumberToString(perp[key]?.long_sz),
    short_sz: safeNumberToString(perp[key]?.short_sz),
  };
}

export const transformPerpData = (response: RawPerpsResponse) => {
  const transformedResponse: PerpsResponse = {
    ...response,
    perps: response.perps.map((perp: RawPerpData) => ({
      ...perp,
      categorys: (perp.categories || []).reduce(
        (acc, category) => {
          acc[category] = true;
          return acc;
        },
        {} as Record<PerpCategories, boolean>,
      ),
      state: {
        ...perp.state,
        funding: safeNumberToString(perp.state.funding),
        open_interest: safeNumberToString(perp.state.open_interest),
        oracle_px: safeNumberToString(perp.state.oracle_px),
        day_base_vlm: safeNumberToString(perp.state.day_base_vlm),
        day_ntl_vlm: safeNumberToString(perp.state.day_ntl_vlm),
        mark_px: safeNumberToString(perp.state.mark_px),
        mid_px: safeNumberToString(perp.state.mid_px),
        prev_day_px: safeNumberToString(perp.state.prev_day_px),
        market_cap: safeNumberToString(perp.state.market_cap),
        liquidity: safeNumberToString(perp.state.liquidity),
        fdv: safeNumberToString(perp.state.fdv),
      },
      extra_state: convertExtraStateData(perp, 'extra_state'),
      extra_state_full: convertExtraStateData(perp, 'extra_state_full'),
      state_series: convertStateSeriesData(perp.state_series)!,
      timeframe_values: {
        volume: safeNumberToString(perp.timeframe_values.volume),
      },
    })),
  };

  return transformedResponse;
};

export async function fetchPerps(params?: FetchPerpsParams) {
  const searchParams = new URLSearchParams();

  if ((params as { exchange: string })?.exchange === 'hypercore') {
    params = {
      ...params,
      exchange: 'hyperliquid',
    };
  }

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
  }

  const query = searchParams.toString();

  const url = query ? `/api/perps?&${query}` : `/api/perps`;

  return request
    .get<RawPerpsResponse>(url)
    .then((response: RawPerpsResponse) => {
      return transformPerpData(response);
    });
}

export async function fetchOrderbookData(perpId: string): Promise<{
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
    perp_exchange: 'Hyperliquid';
    perp_id: string;
    total_sz: number;
    updated_at_millis: number;
  }>(`/api/perps/books/${perpId}`);

  return {
    bids: result.books[0] ?? [],
    asks: result.books[1] ?? [],
  };
}

export async function fetchCandleData(
  coin: string,
  interval: string,
  startTime: number,
  endTime: number,
): Promise<TradingViewBar[]> {
  const result = await request
    .get(`/api/perps/candle/snapshot`, {
      params: { coin, interval, start_time: startTime, end_time: endTime },
    })
    .then((res) => {
      return res.map(
        (item: {
          t: number;
          o: string;
          h: string;
          l: string;
          c: string;
          v: string;
        }) => ({
          time: item.t,
          open: item.o,
          high: item.h,
          low: item.l,
          close: item.c,
          volume: item.v,
        }),
      );
    });

  return result;
}

export async function fetchLiquidityData(perpId: string): Promise<{
  data: [number, number][];
  rawData: [string, Record<string, number>][];
}> {
  const result = await request.get<{
    liquidations: [string, Record<string, number>][];
    perp_exchange: 'Hyperliquid';
    perp_id: string;
    updated_at_millis: number;
  }>(`/api/perps/liquidation/${perpId}`);

  const data = result.liquidations.map(([price, items]) => {
    return [
      Number(price),
      Object.values(items).reduce((acc, curr) => acc + Number(curr), 0),
    ] as [number, number];
  });

  return {
    data: data,
    rawData: result.liquidations,
  };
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

export function fetchTokenPrice(perp_id: string) {
  return request.get<TokenPrice>(`/api/perps/prices/${perp_id}`);
}

export interface CoinglassLiquidationData {
  y_axis: number[]; // Y-axis price levels
  liquidation_leverage_data: [number, number, number][]; // [X-axis index, Y-axis index, liquidation amount in USD]
  price_candlesticks: [
    number, // Timestamp
    string, // Open price
    string, // High price
    string, // Low price
    string, // Close price
    string, // Trading volume
  ][];
}

export async function fetchCoinglassLiquidationHeatmap(
  symbol: string,
  range: string,
): Promise<CoinglassLiquidationData> {
  const searchParams = new URLSearchParams({
    symbol,
    range,
  });

  const response = await fetch(
    `/api/liquidation-heatmap?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error);
  }

  const json = await response.json();

  return json.data;
}
