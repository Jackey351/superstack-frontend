import { ResolutionString } from '@/public/charting_library/charting_library/datafeed-api';
import { CandleSnapshotParameters } from '@nktkas/hyperliquid';

export const TradingviewSupportedIntervals = [
  '1',
  '3',
  '5',
  '15',
  '30',
  '60',
  '120',
  '240',
  '480',
  '720',
  '1D',
  '3D',
  '1W',
  '1M',
] as ResolutionString[];
export const HyperliquidSupportedIntervals = [
  '1m',
  '3m',
  '5m',
  '15m',
  '30m',
  '1h',
  '2h',
  '4h',
  '8h',
  '12h',
  '1d',
  '3d',
  '1w',
  '1M',
];

export function toTradingviewInterval(interval: string): ResolutionString {
  switch (interval) {
    case '1m':
      return '1' as ResolutionString;
    case '3m':
      return '3' as ResolutionString;
    case '5m':
      return '5' as ResolutionString;
    case '15m':
      return '15' as ResolutionString;
    case '30m':
      return '30' as ResolutionString;
    case '1h':
      return '60' as ResolutionString;
    case '2h':
      return '120' as ResolutionString;
    case '4h':
      return '240' as ResolutionString;
    case '8h':
      return '480' as ResolutionString;
    case '12h':
      return '720' as ResolutionString;
    case '1d':
      return '1D' as ResolutionString;
    case '3d':
      return '3D' as ResolutionString;
    case '1w':
      return '1W' as ResolutionString;
    case '1m':
      return '1M' as ResolutionString;
    default:
      return '1D' as ResolutionString;
  }
}
export function toHyperliquidInterval(
  interval: string,
): CandleSnapshotParameters['interval'] | '1s' | '5s' | '15s' | '30s' {
  switch (interval) {
    case '1S':
      return '1s';
    case '5S':
      return '5s';
    case '15S':
      return '15s';
    case '30S':
      return '30s';
    case '1':
      return '1m';
    case '3':
      return '3m';
    case '5':
      return '5m';
    case '15':
      return '15m';
    case '30':
      return '30m';
    case '60':
      return '1h';
    case '120':
      return '2h';
    case '240':
      return '4h';
    case '480':
      return '8h';
    case '720':
      return '12h';
    case '1D':
      return '1d';
    case '3D':
      return '3d';
    case '1W':
      return '1w';
    case '1M':
      return '1M';
    default:
      return '1d';
  }
}
// CandleInterval::S1 => "1s",
// CandleInterval::S5 => "5s",
// CandleInterval::S15 => "15s",
// CandleInterval::S30 => "30s",
// CandleInterval::M1 => "1m",
// CandleInterval::M5 => "5m",
// CandleInterval::M15 => "15m",
// CandleInterval::M30 => "30m",
// CandleInterval::H1 => "1h",
// CandleInterval::H4 => "4h",
// CandleInterval::H8 => "8h",
// CandleInterval::H12 => "12h",
// CandleInterval::H24 => "24h",
// CandleInterval::D3 => "3d",
// CandleInterval::D7 => "7d",
// CandleInterval::D30 => "30d",
export function toSpotInterval(interval: string): string {
  switch (interval) {
    case '1S':
      return '1s';
    case '5S':
      return '5s';
    case '15S':
      return '15s';
    case '30S':
      return '30s';
    case '1':
      return '1m';
    // case '3':
    //   return '3m';
    case '5':
      return '5m';
    case '15':
      return '15m';
    case '30':
      return '30m';
    case '60':
      return '1h';
    // case '120':
    //   return '2h';
    case '240':
      return '4h';
    case '480':
      return '8h';
    case '720':
      return '12h';
    case '1D':
      return '1d';
    case '3D':
      return '3d';
    case '1W':
      return '7d';
    case '1M':
      return '30d';
    default:
      return '1d';
  }
}
