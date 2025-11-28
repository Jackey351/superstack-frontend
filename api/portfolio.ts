import { request } from '@/lib/request';
import { calculatePnlPercentage } from '@/lib/utils';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const convertTimeRange = (timeRange: any) => {
  if (timeRange === '1d') return '24h';
  return timeRange;
};

const calculateCumulativePnl = (
  pnlHistory: Array<{
    timestamp: number;
    account_value: number;
    pnl: number;
  }>,
  accountValueHistory: Array<{
    timestamp: number;
    account_value: number;
  }>,
) => {
  let cumulativePnl = 0;

  return pnlHistory.map((item, index) => {
    cumulativePnl += item.pnl;
    const accountValue =
      accountValueHistory[index]?.account_value ?? item.account_value;

    return {
      timestamp: Math.floor(item.timestamp / 1000),
      account_value: accountValue,
      pnl: item.pnl,
      cumulativePnl,
      pnlPercentage:
        accountValue && Math.abs(cumulativePnl) > 0.01
          ? calculatePnlPercentage(cumulativePnl, accountValue)
          : 0,
    };
  });
};

export interface SpotPNLChart {
  timestamp: number;
  pnl: number;
  pnl_percentage: number;
}

export interface SpotAccountValue {
  timestamp: number;
  value: number;
  valuePercentage: number;
}
export interface SpotPNLStats {
  accountValue: number;
  realizedPnl: number;
  realizedPnlPercentage: number;
  unrealizedPnl: number;
  unrealizedPnlPercentage: number;
  revenue: number;
  spent: number;
  lastTxnDate: string;
  pnlViews: Array<SpotPNLChart>;
  accountValues: Array<SpotAccountValue>;
  totalBought: number;
  totalSold: number;
}
export function fetchSpotPNLStats(params: {
  wallet_address: string;
  range: string;
}) {
  return request.get<SpotPNLStats>('/api/pnl/stats', {
    params: {
      ...params,
      range: convertTimeRange(params.range),
    },
  });
}

export type PortfolioRange =
  | '1h'
  | '4h'
  | '1d'
  | '24h'
  | '7d'
  | '30d'
  | '1y'
  | 'All';
export interface PerpsPortfolioStats {
  range: PortfolioRange;
  accountValueHistory: Array<{
    timestamp: number;
    account_value: number;
  }>;
  pnlHistory: Array<{
    timestamp: number;
    account_value: number;
    pnl: number;
    cumulativePnl: number;
    pnlPercentage: number;
  }>;
  totalPnl: number;
  totalPnlPercentage: number;
}

export async function fetchPerpsPortfolioStats({
  wallet_address,
  range,
}: {
  wallet_address: string;
  range: PortfolioRange;
}): Promise<PerpsPortfolioStats> {
  if (range === '1d') {
    range = '24h';
  }
  const result = await request.get<PerpsPortfolioStats>(
    '/api/perps/portfolio',
    { params: { wallet_address, range } },
  );

  const cumulativePnlHistory = calculateCumulativePnl(
    result.pnlHistory,
    result.accountValueHistory,
  );

  return {
    ...result,
    pnlHistory: cumulativePnlHistory,
    range,
    totalPnl:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.cumulativePnl,
    totalPnlPercentage:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.pnlPercentage,
  };
}

export type SpotPortfolioStats = PerpsPortfolioStats;

export async function fetchSpotPortfolioStats({
  wallet_address,
  range,
}: {
  wallet_address: string;
  range: PortfolioRange;
}): Promise<SpotPortfolioStats> {
  if (range === '1d') {
    range = '24h';
  }
  const result = await request.get<SpotPortfolioStats>('/api/spot/portfolio', {
    params: { wallet_address, range },
  });

  const cumulativePnlHistory = calculateCumulativePnl(
    result.pnlHistory,
    result.accountValueHistory,
  );

  return {
    ...result,
    pnlHistory: cumulativePnlHistory,
    range,
    totalPnl:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.cumulativePnl,
    totalPnlPercentage:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.pnlPercentage,
  };
}

export async function fetchVaultsPortfolioStats({
  wallet_address,
  range,
}: {
  wallet_address: string;
  range: PortfolioRange;
}): Promise<SpotPortfolioStats> {
  if (range === '1d') {
    range = '24h';
  }
  const result = await request.get<SpotPortfolioStats>(
    '/api/vaults/portfolio',
    {
      params: { wallet_address, range },
    },
  );

  const cumulativePnlHistory = calculateCumulativePnl(
    result.pnlHistory,
    result.accountValueHistory,
  );

  return {
    ...result,
    pnlHistory: cumulativePnlHistory,
    range,
    totalPnl:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.cumulativePnl,
    totalPnlPercentage:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.pnlPercentage,
  };
}

export async function fetchAllPortfolioStats({
  vault_address,
  range,
}: {
  vault_address: string;
  range: PortfolioRange;
}): Promise<SpotPortfolioStats> {
  if (range === '1d') {
    range = '24h';
  }
  const result = await request.get<SpotPortfolioStats>('/api/all/portfolio', {
    params: { wallet_address: vault_address, range },
  });

  const cumulativePnlHistory = calculateCumulativePnl(
    result.pnlHistory,
    result.accountValueHistory,
  );

  return {
    ...result,
    pnlHistory: cumulativePnlHistory,
    range,
    totalPnl:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.cumulativePnl,
    totalPnlPercentage:
      cumulativePnlHistory[cumulativePnlHistory.length - 1]?.pnlPercentage,
  };
}

export type CashBalance = Awaited<ReturnType<typeof fetchCashBalance>>[number];

export async function fetchCashBalance(params: { wallet_address: string }) {
  const result = await request.get<{
    balances: {
      balance: number;
      deposited: number;
      token_symbol: string;
      withdrew: number;
      chain: 'solana' | 'hypercore';
    }[];
  }>('/api/cash/balance', { params });

  return result.balances;
}

export async function fetchCashAccountValue(params: {
  wallet_address: string;
  start_timestamp?: number;
  end_timestamp?: number;
}) {
  const result = await request.get<{
    data: {
      timestamp: number;
      value: number;
      percentage: number;
    }[];
  }>('/api/cash/account-value', { params });

  return result.data.map(
    (i) =>
      [i.timestamp * 1000, i.value, i.percentage] as [number, number, number],
  );
}

export type CashSummary = Awaited<ReturnType<typeof fetchCashSummary>>;

export async function fetchCashSummary(params: {
  wallet_address: string;
  since_timestamp?: number;
}) {
  const result = await request.get<{
    cash_account_value: number;
    deposit_usd: number;
    last_txn_date: number;
    withdrawal_usd: number;
  }>('/api/activity/summary?token_filter=cash', { params });

  result.last_txn_date = result.last_txn_date
    ? result.last_txn_date * 1000
    : result.last_txn_date;

  return result;
}
