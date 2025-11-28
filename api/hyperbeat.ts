import { request } from '@/lib/request';

export interface HyperbeatVaultInfo {
  address: string;
  symbol: string;
  name: string;
  provider: string;
  description: string;
  chain: string;
  chainId: number;
  coingeckoId: string;
  deployedBlock?: number;
  type?: string;
  oracle: string;
  tokenPriceOracle: string;
}

export interface HyperbeatVaultCurrentApy {
  apy_1d: number;
  apy_3d?: number;
  apy_7d: number;
  apy_30d: number;
  apy_since_launch?: number;
  timestamp: number;
  lastUpdated: string;
}

export interface HyperbeatVaultCurrentTvl {
  totalValueLocked: number;
  sharePrice: number;
  timestamp: number;
  lastUpdated: string;
}

export interface HyperbeatVaultPositionDetailed {
  allocation: number;
  groupId: string;
  groupType: string;
  lastUpdated: string;
  position: string;
  positionRole: string;
  protocol: string;
  value: number;
}

export interface HyperbeatVaultCurrentPositions {
  summary: HyperbeatVaultPositionSummary;
  // breakdown: any[];
  detailed: HyperbeatVaultPositionDetailed[];
}

export interface HyperbeatVaultPositionSummary {
  totalValue: number;
  count: number;
  lastUpdated: string;
}

export interface HyperbeatVaultHistory {
  fullAPYHistory: HyperbeatVaultFullApyhistory[];
  tvlHistory: HyperbeatVaultTvlHistory[];
  exchangeRates: HyperbeatVaultExchangeRate[];
  pnlHistory: HyperbeatVaultPnlHistory[];
}

export interface HyperbeatVaultFullApyhistory {
  date: string;
  apy: number;
  apy_1d?: number;
  apy_3d?: number;
  apy_7d?: number;
  apy_30d?: number;
  apy_since_launch?: number;
  timestamp: number;
}

export interface HyperbeatVaultTvlHistory {
  date: string;
  datetime: string;
  total_value_locked: number;
  share_price: number;
  timestamp: number;
  created_at: string;
}

export interface HyperbeatVaultExchangeRate {
  data: number;
  roundId: number;
  timestamp: number;
}

export interface HyperbeatVaultPnlHistory {
  date: string;
  totalPnLSinceInception: number;
  cumulativeFunding: number;
  perpUnrealizedPnl: number;
  spotUnrealizedPnl: number;
  totalUnrealizedPnl: number;
  perpRealizedPnl: number;
  spotRealizedPnl: number;
  totalRealizedPnl: number;
  capitalFlows: number;
  spotEntryValue?: number;
  spotCurrentValue: number;
  spotCurrentAmount: number;
  spotAverageEntryPrice: number;
  currentTokenPrice: number;
  hedgeOffset: number;
  isGoodHedge: boolean;
  timestamp: number;
}

export interface HyperbeatVaultMetadata {
  totalAPYRecords: number;
  totalTVLRecords: number;
  totalExchangeRates: number;
  totalPnLRecords: number;
  totalPositions: number;
  lastUpdated: string;
}

export interface HyperbeatVaultCurrentVolume {
  spotVolume24h: number;
  perpVolume24h: number;
  totalVolume24h: number;
  spotVolumeInception: number;
  perpVolumeInception: number;
  totalVolumeInception: number;
  spotVolumeWeek: number;
  perpVolumeWeek: number;
  totalVolumeWeek: number;
  spotVolumeMonth: number;
  perpVolumeMonth: number;
  totalVolumeMonth: number;
  perpValue: number;
  spotValue: number;
  idleValue: number;
  shortLeverage: number;
  lastUpdated: string;
  timestamp: number;
  dataSource: string;
}

export interface HyperbeatVaultCurrentPnL {
  totalPnLSinceInception: number;
  cumulativeFunding: number;
  perpUnrealizedPnl: number;
  spotUnrealizedPnl: number;
  totalUnrealizedPnl: number;
  perpRealizedPnl: number;
  spotRealizedPnl: number;
  totalRealizedPnl: number;
  capitalFlows: number;
  spotEntryValue?: number;
  spotCurrentValue: number;
  spotCurrentAmount: number;
  spotAverageEntryPrice: number;
  currentTokenPrice: number;
  hedgeOffset: number;
  isGoodHedge: boolean;
  lastUpdated: string;
  timestamp: number;
}
export interface HyperbeatVault {
  vaultInfo: HyperbeatVaultInfo;
  currentAPY: HyperbeatVaultCurrentApy;
  currentTVL: HyperbeatVaultCurrentTvl;
  currentPositions: HyperbeatVaultCurrentPositions;
  history: HyperbeatVaultHistory;
  metadata: HyperbeatVaultMetadata;
  currentVolume?: HyperbeatVaultCurrentVolume;
  currentPnL?: HyperbeatVaultCurrentPnL;
}

export interface HyperbeatMidasVaultApyInfos {
  vault: string;
  apy_1d: number;
  apy_7d: number;
  apy_30d: number;
  apy_all_time: number;
  current_ratio: string;
  last_update_timestamp: string;
}

export function fetchHyperbeatVaultsInfos() {
  return request
    .get<{
      vaults: HyperbeatVault[];
      total: number;
      lastUpdated: string;
    }>('https://app.hyperbeat.org/api/hyperfolio/vaults-infos')
    .then((res) => res.vaults ?? []);
}

export function fetchHyperbeatVaultInfo(vaultAddress: string) {
  return request
    .get<HyperbeatVault>(
      'https://app.hyperbeat.org/api/hyperfolio/vault-infos',
      {
        params: {
          vaultAddress,
        },
      },
    )
    .then((res) => res ?? null);
}

export function fetchHyperbeatVaultsTvlInfos() {
  return request
    .get<{
      data: Array<{
        vaultContract: string;
        tvlUsd: string;
        sharePrice: string;
        underlyingPrice: string;
      }>;
    }>('https://api.hyperbeat.org/api/v1/vault-tvl')
    .then((res) => res.data ?? []);
}

export function fetchHyperbeatVaultTvlHistory(
  vaultAddress: string,
  interval: '1d' | '1h' = '1d',
) {
  return request
    .post<{
      data: {
        timeseriesCalls: Array<{
          name: string;
          valuesKey: string;
          data: Array<{
            timestamp: number;
            value: number;
          }>;
        }>;
      };
      // }>('https://app.hyperbeat.org/api/parsec/tvl', {
    }>('/api/hyperbeat/tvl', {
      data: {
        operationName: 'TimeseriesMulticall',
        query:
          'query TimeseriesMulticall($names: [String]!, $argss: [Map]!, $limit: Int!, $interval: String!) {\n\t\t\ttimeseriesCalls(\n\t\t\t\tnames: $names\n\t\t\t\targss: $argss\n\t\t\t\tlimit: $limit\n\t\t\t\tinterval: $interval\n\t\t\t) {\n\t\t\t\tname\n\t\t\t\tvaluesKey\n\t\t\t\tdata {\n\t\t\t\t\ttimestamp\n\t\t\t\t\tvalue\n\t\t\t\t\tvalues\n\t\t\t\t}\n\t\t\t}\n\t\t}',
        variables: {
          names: ['token_supply'],
          argss: [
            JSON.stringify({
              chain: 'hyper_evm',
              address: vaultAddress,
            }),
          ],
          interval: interval,
          limit: 240,
        },
      },
    })
    .then((res) => res.data?.timeseriesCalls ?? []);
}

export function fetchHyperbeatMidasVaultsApyInfos() {
  return request
    .get<{
      vaults: Array<HyperbeatMidasVaultApyInfos>;
    }>('https://api.hyperbeat.org/api/v1/midas-vaults-apy')
    .then((res) => res.vaults ?? []);
}

export function fetchHyperbeatDnVaultsApyInfos(vaultName: string) {
  return request.get<{
    vault: string;
    apy_percent: number;
    total_position_value: number;
    short_position_value: number;
    funding_rate_hourly: number;
    funding_rate_annualized: number;
    apy_1d: number;
    apy_7d: number;
    apy_30d: number;
    perp_volume_inception: number;
    spot_volume_inception: number;
  }>('https://api.hyperbeat.org/api/v1/dn-live-apy', {
    params: { vault: vaultName },
  });
}

export function fetchHyperbeatDnAllocations(vault: 'dnhype' | 'dnpump') {
  return request.get<{
    data: {
      positions: {
        allocation: number;
        position: 'HYPE spot';
        protocol: string;
        value: number;

        side?: 'long' | 'short';
        funding?: number;
        leverage?: number;
        positionValue?: number;
      }[];
    };
    success: boolean;
  }>('https://api.hyperbeat.org/api/v1/dn-allocations', {
    params: { vault },
  });
}

export interface HyperbeatVaultPointsResponse {
  data: {
    user: string;
    points: Array<{
      address: string;
      provider: string;
      total_value: number;
      updated_at: number;
      vault_details: [
        {
          vault_address: string;
          total_points: number;
          deposit_amount: number;
          deposit_amount_native: number;
          has_pending_rewards: boolean;
        },
      ];
    }>;
    total_points: number;
  };
}
export function fetchHyperbeatVaultPoints(userWallet: string) {
  return request.get<HyperbeatVaultPointsResponse>(
    `${window.location.origin}/api/hyperbeat/points`,
    {
      params: {
        user: userWallet,
      },
    },
  );
}

export interface HyperbeatVaultYieldEarned {
  current_position_value_native: number;
  current_position_value_usd: number;
  realized_yield_native: number;
  realized_yield_usd: number;
  token_price: number;
  total_amount_deposited: number;
  total_amount_withdrawn: number;
  total_shares: number;
  total_yield: number;
  total_yield_native: number;
  total_yield_usd: number;
  unrealized_yield_native: number;
  unrealized_yield_usd: number;
}
export async function fetchHyperbeatVaultYieldEarned(
  vaultAddress: string,
  userAddress: string,
) {
  try {
    const response = await request.get<{
      data: HyperbeatVaultYieldEarned;
    }>(
      `https://api.hyperbeat.org/api/v1/vaults/${vaultAddress}/yield-earned/${userAddress}`,
    );
    return response.data;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error &&
      'status' in error &&
      error.status === 404
    ) {
      return null;
    }
    throw error;
  }
}

export async function fetchHyperbeatVaultHistoricalTvl(vaultAddress: string) {
  const result = await request.get<{
    data: {
      vaultToken: string;
      vaultName: string;
      vaultType: string;
      dataPoints: Array<{
        assetPriceUsd: number;
        balanceInVaultTokens: number;
        exchangeRate: number;
        snapshotTime: string;
        timestamp: string;
        totalBalanceRaw: number;
        tvlUsd: number;
        underlyingAmount: number;
      }>;
    };
    success: boolean;
    totalDataPoints: number;
    message: string;
  }>(`https://api.hyperbeat.org/api/v1/vaults/${vaultAddress}/historical-tvl`);

  return result.data.dataPoints
    .map((e) => {
      let t;
      try {
        t = ((e) => {
          if ('number' == typeof e) return e >= 1e10 ? e : 1e3 * e;
          const t = Number(e);
          if (!Number.isNaN(t)) return t >= 1e10 ? t : 1e3 * t;
          const r = new Date(e).getTime();
          if (Number.isNaN(r)) throw Error(`Invalid timestamp format: ${e}`);
          return r;
        })(e.timestamp);
      } catch (t) {
        return (
          console.warn(
            `Invalid timestamp format for TVL data point: ${e.timestamp}`,
            t,
          ),
          null
        );
      }
      const r = new Date(t);
      r.setUTCHours(0, 0, 0, 0);
      const n = r.getTime();
      return Number.isNaN(e.tvlUsd) || e.tvlUsd < 0
        ? null
        : {
            timestamp: n,
            tvl: e.tvlUsd / 1e6,
            tvlRaw: e.tvlUsd,
          };
    })
    .filter((e) => null !== e);
}

export interface HyperbeatVaultApy {
  vault_address: string;
  vault_symbol: string;
  apy: string;
  apy_1d: string;
  apy_3d: string;
  apy_7d: string;
  apy_30d: string;
  apy_since_launch: string;
  last_updated: string;
}
export function fetchHyperbeatVaultApy() {
  return request.get<{
    data: Array<HyperbeatVaultApy>;
  }>(`https://api.hyperbeat.org/api/v1/vaults/apy`);
}
