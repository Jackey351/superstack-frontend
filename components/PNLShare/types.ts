export interface PerpShare {
  type: 'perp';
  symbol: string;
  leverage?: number;
  entrySide: 'long' | 'short';
  entryPriceInUSD: number;
  markPriceInUSD: number;
  isClosed?: boolean;
  sizeDecimals: number;
  pnlInUSD: number;
  pnlPercentage?: number;
}

export interface SpotShare {
  type: 'spot';
  symbol: string;
  entryPriceInUSD: number;
  markPriceInUSD: number;
  sizeDecimals: number;
  pnlInUSD: number;
  pnlPercentage: number;
  tokenMint: string;
  imageUrl: string;
  isClosed?: boolean;
  chain?: string;
}

export interface PerpsAccountShare {
  type: 'perpsAccount' | 'spotAccount';
  investedInUSD: number;
  volumeInUSD: number;
  pnlInUSD: number;
  pnlPercentage: number;
  currentTimeRange: string;
  timeRanges: string[];
  onTimeRangeChange: (timeRange: string) => void;
}
