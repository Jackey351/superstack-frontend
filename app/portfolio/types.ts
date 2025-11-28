import { PortfolioRange } from '@/api/portfolio';

export enum TimeRange {
  H1 = '1h',
  H4 = '4h',
  D1 = '1d',
  D7 = '7d',
  M1 = '30d',
  Y1 = '1y',
  ALL = 'All',
}

export type VolumeView = {
  startTimestamp: number;
  totalSold?: number;
  totalBought?: number;
  invested?: number;
  volume?: number;
};

export type PortfolioData = {
  accountValue: number;
  lastTxnTimestamp?: number;
  volumeViews?: Record<TimeRange, VolumeView>;
};

// export type PortfolioTab = 'spot' | 'perps' | 'cash';
export type PortfolioTab = 'spot' | 'perps' | 'vaults';

export const PerpsStartTimestampMap: Record<PortfolioRange, number> = {
  '1h': Date.now() - 1000 * 60 * 60,
  '4h': Date.now() - 1000 * 60 * 60 * 4,
  '1d': Date.now() - 1000 * 60 * 60 * 24,
  '24h': Date.now() - 1000 * 60 * 60 * 24,
  '7d': Date.now() - 1000 * 60 * 60 * 24 * 7,
  '30d': Date.now() - 1000 * 60 * 60 * 24 * 30,
  '1y': Date.now() - 1000 * 60 * 60 * 24 * 365,
  All: Date.now() - 1000 * 60 * 60 * 24 * 365 * 10,
};

// '1h' | '24h' | '7d' | '30d' | '1y' | 'All'
export const PerpsTimeRangeOptions: {
  label: string;
  value: PortfolioRange;
  internalValue?: number;
}[] = [
  { label: '1h', value: '1h', internalValue: 15 * 1000 },
  { label: '4h', value: '4h', internalValue: 60 * 1000 },
  { label: '1d', value: '24h', internalValue: 5 * 60 * 1000 },
  { label: '7d', value: '7d', internalValue: 30 * 60 * 1000 },
  { label: '30d', value: '30d' },
  { label: '1y', value: '1y' },
  { label: 'All', value: 'All' },
];

export const SpotTimeRangeOptions = PerpsTimeRangeOptions;

export const VaultsTimeRangeOptions = PerpsTimeRangeOptions;

export const AllTimeRangeOptions = PerpsTimeRangeOptions;
