import { SpotMetaAndAssetCtxsResponse } from '@nktkas/hyperliquid';
import * as clique from 'superstack-wallet-sdk';
// TradingView specific types
export interface TradingViewBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type HyperliquidTIF =
  | 'Gtc'
  | 'Ioc'
  | 'Alo'
  | 'FrontendMarket'
  | 'LiquidationMarket';

export type Resolution =
  | '1'
  | '5'
  | '15'
  | '30'
  | '60'
  | '240'
  | '1D'
  | '1W'
  | '1M';

export interface TradingViewConfig {
  supported_resolutions: string[];
  supports_marks: boolean;
  supports_time: boolean;
  supports_timescale_marks: boolean;
}

// Order service types
export interface OrderFormData {
  coin: string;
  side: 'buy' | 'sell';
  type: 'limit' | 'market';
  price: string;
  size: string;
  reduceOnly: boolean;
  timeInForce?: 'GTC' | 'IOC' | 'FOK' | 'FM' | 'LM';
}

// Main service types
export interface HyperliquidServiceOptions {
  isTestnet?: boolean;
  wallet?: clique.WalletClient;
}

export interface GetSpotMarketMetaParams {
  sortBy: 'marketCap' | 'price' | '24hVolume' | '24hChange';
  sortDirection: 'asc' | 'desc';
  filter: {
    marketCap?: {
      min: number;
      max: number;
    };
    change?: {
      min: number;
      max: number;
    };
    volume?: {
      min: number;
      max: number;
    };
    fdv?: {
      min: number;
      max: number;
    };
  };
}

export interface SpotMarket {
  universe: SpotMetaAndAssetCtxsResponse[0]['universe'][number];
  token: SpotMetaAndAssetCtxsResponse[0]['tokens'][number];
  assetCtx: SpotMetaAndAssetCtxsResponse[1][number];
}

export interface HyperliquidSpotBalance {
  coin: string;
  token: number;
  total: string;
  hold: string;
  entryNtl: string;
}

// Define Scale Order parameters interface
export interface ScaleOrderParams {
  startPrice: number; // Starting price
  endPrice: number; // Ending price
  size: number; // Total order size (e.g., ETH amount)
  totalOrders: number; // Number of split limit orders
  sizeSkew: number; // Skew parameter, positive integer [1, 100]
  szDecimals: number; // Order size precision (decimal places, e.g., 3 means 0.001)
}

// Calculate Scale Order size allocation
export function calculateScaleOrder(
  params: ScaleOrderParams,
): { price: number; orderSize: number }[] {
  const { startPrice, endPrice, size, totalOrders, sizeSkew, szDecimals } =
    params;

  // Validate inputs
  if (!Number.isInteger(sizeSkew) || sizeSkew < 1 || sizeSkew > 100) {
    throw new Error('SizeSkew must be an integer between 1 and 100');
  }
  if (totalOrders < 2) {
    throw new Error('TotalOrders must be at least 2');
  }
  if (size <= 0) {
    throw new Error('Size must be positive');
  }
  if (szDecimals < 0) {
    throw new Error('szDecimals must be non-negative');
  }

  // Step 1: Calculate price points
  const priceStep = (endPrice - startPrice) / (totalOrders - 1);
  const prices = Array.from(
    { length: totalOrders },
    (_, i) => startPrice + i * priceStep,
  );

  // Step 2: Calculate weights
  const weights = Array.from({ length: totalOrders }, (_, i) => {
    const t = i / (totalOrders - 1); // Normalized price index [0, 1]
    return 1 + (sizeSkew - 1) * t; // Weight formula: 1 + (SizeSkew - 1) * t
  });

  // Step 3: Calculate total weight
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  // Step 4: Allocate order sizes
  const orderSizes = weights.map((weight) => (size * weight) / totalWeight);

  // Step 5: Round according to szDecimals
  const multiplier = Math.pow(10, szDecimals);
  const roundedSizes = orderSizes.map(
    (orderSize) => Math.round(orderSize * multiplier) / multiplier,
  );

  // Step 6: Adjust total to match original size
  const currentTotal = roundedSizes.reduce((sum, s) => sum + s, 0);
  if (currentTotal !== size) {
    const diff = size - currentTotal;
    // Add difference to last order (simple adjustment, actual Hyperliquid may have different logic)
    roundedSizes[totalOrders - 1] =
      Math.round((roundedSizes[totalOrders - 1] + diff) * multiplier) /
      multiplier;
  }

  // Return results
  return prices.map((price, i) => ({
    price,
    orderSize: roundedSizes[i],
  }));
}
