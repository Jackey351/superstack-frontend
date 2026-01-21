/**
 * Calculate available trading balance for a token (Available to Trade)
 *
 * This function calculates the available trading balance for a specific market after considering all positions and orders.
 * Available balance = Total account value - Cross initial margin requirement - All markets' order margin
 *
 * Parameters:
 * - markets: Market info object
 * - prices: Price object (mark prices)
 * - positions: Position info object
 * - orders: Order info object
 * - totalAccountValue: Total account value = Cross margin + Cross unrealized PnL
 *   - Cross margin = Total margin - Isolated margin
 *   - Cross unrealized PnL = Sum of unrealized PnL of all cross positions
 * - crossInitialMarginReq: Cross initial margin requirement = Sum of initial margin requirements of all cross positions
 * - targetMarketId: Target market ID (current market ID)
 * - isOrderShort: Whether the order direction is short
 */

import {
  OrderBookDetail,
  LighterPosition,
  LighterOrder,
  LighterPerpsMarketStats,
} from '@/services/lighter/types';
import { OrderType } from '../types';
import BigNumber from 'bignumber.js';

/**
 * Return value for order margin calculation
 */
interface OrderMarginResult {
  sameSideOrderMargin: number; // Same-side order margin (same direction as position)
  oppositeSideOrderMargin: number; // Opposite-side order margin (opposite direction to position)
}

/**
 * Convert margin fraction to decimal
 * Example: 500 -> 0.05 (because 500/10000 = 0.05)
 *
 * @param marginFraction Margin fraction (e.g., 500 represents 5%)
 * @returns Margin ratio (decimal form, e.g., 0.05)
 */
export function convertMarginFractionToDecimal(marginFraction: number): number {
  return marginFraction / 10000;
}

/**
 * Margin mode constants
 */
const MARGIN_MODE = {
  CROSS: 0, // Cross margin mode
  ISOLATED: 1, // Isolated margin mode
} as const;

/**
 * Filter valid orders (non reduce_only and type is Limit/StopLossLimit/TakeProfitLimit)
 *
 * @param order Order
 * @returns Whether it's a valid order
 */
function isValidOrderForMarginCalculation(order: LighterOrder): boolean {
  return (
    !order.reduce_only &&
    (order.type === OrderType.LIMIT ||
      order.type === OrderType.STOP_LIMIT ||
      order.type === 'TakeProfitLimit' ||
      order.type === 'StopLossLimit')
  );
}

/**
 * Calculate Unrealized PnL
 *
 * @param position Position info
 * @param currentPrice Current price
 * @returns Unrealized PnL
 */
export function calculateLighterUnrealizedPnl(
  position: LighterPosition,
  currentPrice: number,
): number {
  const positionSize =
    typeof position.position === 'string'
      ? Number(position.position)
      : position.position;
  const avgEntryPrice =
    typeof position.avg_entry_price === 'string'
      ? Number(position.avg_entry_price)
      : position.avg_entry_price;

  return positionSize * (currentPrice - avgEntryPrice) * position.sign;
}

/**
 * Partition array by condition
 *
 * @param array Array to partition
 * @param predicate Partition condition function
 * @returns Returns [items satisfying condition, items not satisfying condition]
 */
function partition<T>(array: T[], predicate: (item: T) => boolean): [T[], T[]] {
  const trueItems: T[] = [];
  const falseItems: T[] = [];

  for (const item of array) {
    if (predicate(item)) {
      trueItems.push(item);
    } else {
      falseItems.push(item);
    }
  }

  return [trueItems, falseItems];
}

/**
 * Calculate same-side and opposite-side order values
 *
 * @param orders Order list
 * @param isShortPosition Whether position is short (true means short)
 * @returns Same-side and opposite-side order values
 */
function calculateOrderValues(
  orders: LighterOrder[],
  isShortPosition: boolean,
): {
  sameSideOrderValue: number;
  oppositeSideOrderValue: number;
} {
  // Filter valid orders
  const validOrders = orders.filter(isValidOrderForMarginCalculation);

  // Group by is_ask: asks (sell orders) and bids (buy orders)
  const [asks, bids] = partition(validOrders, (order) => order.is_ask);

  // Calculate total ask value (sell orders)
  const askValue = asks.reduce(
    (sum, order) =>
      sum + Number(order.remaining_base_amount) * Number(order.price),
    0,
  );

  // Calculate total bid value (buy orders)
  const bidValue = bids.reduce(
    (sum, order) =>
      sum + Number(order.remaining_base_amount) * Number(order.price),
    0,
  );

  // If position is short, asks are same-side and bids are opposite-side
  // If position is long, bids are same-side and asks are opposite-side
  return {
    sameSideOrderValue: isShortPosition ? askValue : bidValue,
    oppositeSideOrderValue: isShortPosition ? bidValue : askValue,
  };
}

/**
 * Calculate order margin (Yve function)
 *
 * @param marginFraction Margin ratio (decimal form)
 * @param price Current price
 * @param orders Order list
 * @param position Position info
 * @returns Same-side and opposite-side order margin
 */
function calculateOrderMargin(
  marginFraction: number,
  price: string,
  orders: LighterOrder[],
  position: LighterPosition | undefined,
): OrderMarginResult {
  // Calculate same-side and opposite-side order values
  const { sameSideOrderValue, oppositeSideOrderValue } = calculateOrderValues(
    orders,
    position?.sign === -1, // -1 means short
  );

  // Calculate same-side order margin
  const sameSideOrderMargin = sameSideOrderValue * marginFraction;

  // Calculate opposite-side order margin
  let oppositeSideOrderMargin = oppositeSideOrderValue * marginFraction;

  // If no position, return directly
  if (!position?.position) {
    return {
      sameSideOrderMargin,
      oppositeSideOrderMargin,
    };
  }

  // Calculate position value
  const positionSize =
    typeof position.position === 'string'
      ? Number(position.position)
      : position.position;
  const positionValue = positionSize * Number(price);

  // Adjust opposite-side order margin based on margin mode
  if (position.margin_mode === MARGIN_MODE.CROSS) {
    // Cross mode: subtract 2x position value * margin ratio from opposite-side order margin
    oppositeSideOrderMargin -= 2 * positionValue * marginFraction;
  } else {
    // Isolated mode: subtract position value * margin ratio + allocated margin + unrealized PnL
    const allocatedMargin =
      typeof position.allocated_margin === 'string'
        ? Number(position.allocated_margin)
        : position.allocated_margin;
    const unrealizedPnl = calculateLighterUnrealizedPnl(
      position,
      Number(price),
    );
    oppositeSideOrderMargin -=
      positionValue * marginFraction + allocatedMargin + unrealizedPnl;
  }

  return {
    sameSideOrderMargin,
    oppositeSideOrderMargin,
  };
}

/**
 * Format or round function (corresponding to Or function)
 * Uses BigNumber for rounding, defaults to 2 decimal places, rounds down
 *
 * @param value Value to format
 * @param decimalPlaces Number of decimal places to keep, defaults to 2
 * @returns Formatted value
 */
function formatValue(value: number, decimalPlaces: number = 2): number {
  return BigNumber(value)
    .decimalPlaces(decimalPlaces, BigNumber.ROUND_DOWN)
    .toNumber();
}

/**
 * Calculate initial margin requirement
 * Used to calculate initial margin requirement for a position
 *
 * @param positionSize Position size
 * @param price Current price
 * @param initialMarginFraction Initial margin fraction
 * @returns Initial margin requirement
 */
export function calculateLighterInitialMarginReq(
  positionSize: number,
  price: number,
  initialMarginFraction: number,
): number {
  const marginFraction = convertMarginFractionToDecimal(initialMarginFraction);
  return positionSize * price * marginFraction;
}

/**
 * Calculate cross initial margin requirement
 * Calculate sum of initial margin requirements for all cross positions
 *
 * @param crossPositions Cross position info object (margin_mode === CROSS)
 * @param markPrices Price object, key is market ID, value is mark price
 * @returns Sum of cross initial margin requirements
 */
export function calculateLighterCrossInitialMarginReq(
  crossPositions: Record<string, LighterPosition>,
  markPrices: Record<string, string>,
): number {
  return Object.entries(crossPositions).reduce(
    (sum, [marketIdStr, position]) => {
      const marketId = Number(marketIdStr);
      const price = Number(markPrices[marketId]) ?? 0;
      const positionSize =
        typeof position.position === 'string'
          ? Number(position.position)
          : position.position;
      const initialMarginFraction =
        typeof position.initial_margin_fraction === 'string'
          ? Number(position.initial_margin_fraction)
          : position.initial_margin_fraction;

      return (
        sum +
        calculateLighterInitialMarginReq(
          positionSize,
          price,
          initialMarginFraction * 100,
        )
      );
    },
    0,
  );
}

export function calculateLighterCrossMaintenanceMarginReq(
  markets: Record<string, OrderBookDetail | undefined>,
  crossPositions: Record<string, LighterPosition>,
  markPrices: Record<string, string>,
): number {
  return Object.entries(crossPositions).reduce(
    (sum, [marketIdStr, position]) => {
      const marketId = Number(marketIdStr);
      const price = Number(markPrices[marketId]) ?? 0;
      const positionSize =
        typeof position.position === 'string'
          ? Number(position.position)
          : position.position;
      const maintenanceMarginFraction = Number(
        markets[marketIdStr]?.maintenance_margin_fraction ?? 0,
      );

      return (
        sum +
        calculateLighterInitialMarginReq(
          positionSize,
          price,
          maintenanceMarginFraction,
        )
      );
    },
    0,
  );
}

/**
 * Calculate cross unrealized PnL
 * Calculate sum of unrealized PnL for all cross positions
 *
 * @param crossPositions Cross position info object (margin_mode === CROSS)
 * @param markPrices Price object, key is market ID, value is mark price
 * @returns Sum of cross unrealized PnL
 */
export function calculateLighterCrossUnrealizedPnl(
  crossPositions: Record<string, LighterPosition>,
  markPrices: Record<string, string>,
): number {
  return Object.entries(crossPositions).reduce(
    (sum, [marketIdStr, position]) => {
      const marketId = Number(marketIdStr);
      const price = Number(markPrices[marketId]) ?? 0;
      return sum + calculateLighterUnrealizedPnl(position, price);
    },
    0,
  );
}

/**
 * Calculate isolated collateral sum
 * Calculate sum of allocated margin for all isolated positions
 *
 * @param isolatedPositions Isolated position info object (margin_mode !== CROSS)
 * @returns Sum of isolated collateral
 */
export function calculateLighterIsolatedCollateral(
  isolatedPositions: Record<string, LighterPosition>,
): number {
  return Object.values(isolatedPositions).reduce((sum, position) => {
    const allocatedMargin =
      typeof position.allocated_margin === 'string'
        ? Number(position.allocated_margin)
        : position.allocated_margin;
    return sum + allocatedMargin;
  }, 0);
}

/**
 * Calculate total account value
 * Total account value = Cross margin + Cross unrealized PnL
 * Cross margin = Total margin - Isolated margin
 *
 * @param totalCollateral Total collateral (portfolioStats?.collateral)
 * @param isolatedCollateral Sum of isolated collateral
 * @param crossUnrealizedPnl Sum of cross unrealized PnL
 * @returns Total account value, returns null if any input is null
 */
export function calculateLighterTotalAccountValue(
  totalCollateral: string | null,
  isolatedCollateral: number | null,
  crossUnrealizedPnl: number | null,
): number | null {
  if (totalCollateral === null || isolatedCollateral === null) {
    return null;
  }
  const crossCollateral = Number(totalCollateral) - isolatedCollateral;
  const unrealizedPnl = crossUnrealizedPnl ?? 0;
  return crossCollateral + unrealizedPnl;
}

/**
 * Select mark prices for order margin calculation (corresponding to K5 function)
 *
 * Returns an object containing all markets that need order margin calculation and their mark_price:
 * - Markets with positions
 * - Markets with active orders
 * - Current market (even without positions and orders)
 *
 * @param activeOrders Active orders object, key is market ID (string), value is order array
 * @param positions Position info object, key is market ID (string), value is position details
 * @param currentMarketId Current market ID
 * @param perpsMarketsStats Market statistics object, key is market ID (string), value is market stats
 * @returns mark prices object, key is market ID (string), value is mark_price (string)
 */
export function calculateLighterOrderMarginMarkPrices(
  activeOrders: Record<string, LighterOrder[]>,
  positions: Record<string, LighterPosition>,
  currentMarketId: number,
  perpsMarketsStats: Record<string, LighterPerpsMarketStats | undefined>,
): Record<string, string> {
  const result: Record<string, string> = {};

  // Iterate through all market statistics
  Object.entries(perpsMarketsStats).forEach(([marketIdStr, marketStats]) => {
    if (!marketStats?.mark_price) {
      return;
    }

    const marketId = Number(marketIdStr);
    const hasPosition = !!positions[marketIdStr]?.position;
    const hasActiveOrders = !!(activeOrders[marketIdStr]?.length ?? 0);
    const isCurrentMarket = marketId === currentMarketId;

    // If any condition is met, include this market's mark_price
    if (hasPosition || hasActiveOrders || isCurrentMarket) {
      result[marketIdStr] = marketStats.mark_price;
    }
  });

  return result;
}

/**
 * Calculate available trading balance for a token
 *
 * @param markets Market info object, key is market ID, value is market details
 * @param prices Price object, key is market ID, value is price (mark prices)
 * @param positions Position info object, key is market ID, value is position details
 * @param orders Order info object, key is market ID, value is order array
 * @param totalAccountValue Total account value (cross margin + cross unrealized PnL)
 *   - Cross margin = Total margin - Isolated margin
 *   - Cross unrealized PnL = Sum of unrealized PnL of all cross positions
 * @param crossInitialMarginReq Cross initial margin requirement
 *   - Sum of initial margin requirements of all cross positions
 * @param targetMarketId Target market ID (market to calculate available balance, i.e., current market ID)
 * @param isOrderShort Whether order direction is short
 *   - If form type is "closePosition" and current market has position:
 *     - When position sign === 1 (long), close is short, returns true
 *     - When position sign === -1 (short), close is long, returns false
 *   - Otherwise returns user's chosen order direction (Short = true, Long = false)
 * @returns Available trading balance, returns null if input is invalid
 */
export function calculateLighterAvailableToTrade(
  markets: Record<string, OrderBookDetail | undefined>,
  prices: Record<string, string>,
  positions: Record<string, LighterPosition>,
  orders: Record<string, LighterOrder[]>,
  totalAccountValue: number | null,
  crossInitialMarginReq: number | null,
  targetMarketId: number,
  isOrderShort: boolean,
): number | null {
  // If total account value or cross initial margin req is null, or positions don't exist, return null
  if (
    totalAccountValue === null ||
    crossInitialMarginReq === null ||
    !positions
  ) {
    return null;
  }

  // Calculate sum of order margin for all markets
  const totalOrderMargin = Object.entries(markets).reduce(
    (accumulator, [marketIdStr, marketInfo]) => {
      const marketId = Number(marketIdStr);
      const position = positions[marketId];
      const isShortPosition = position?.sign === -1; // Position direction: -1 means short
      const price = prices[marketId] ?? 0;

      // Get initial margin ratio (decimal form)
      // Handle case where initial_margin_fraction may be string or number
      const marginFractionValue =
        typeof position?.initial_margin_fraction === 'string'
          ? Number(position.initial_margin_fraction) * 100
          : typeof position?.initial_margin_fraction === 'number'
            ? position?.initial_margin_fraction * 100
            : (marketInfo?.default_initial_margin_fraction ?? 0);
      const marginFraction =
        convertMarginFractionToDecimal(marginFractionValue);

      // Get order list for this market
      const marketOrders = orders[marketId] ?? [];

      // If no position and no orders, skip
      if (!position?.position && marketOrders.length === 0) {
        return accumulator;
      }

      // Calculate same-side and opposite-side order margin
      const { sameSideOrderMargin, oppositeSideOrderMargin } =
        calculateOrderMargin(marginFraction, price, marketOrders, position);

      // If target market, choose corresponding margin based on order direction
      if (marketId === targetMarketId) {
        // If order direction matches position direction, use same-side margin; otherwise use opposite-side margin
        // isOrderShort: true means short, false means long
        // isShortPosition: true means position is short (sign === -1)
        return (
          accumulator +
          (isOrderShort === isShortPosition
            ? sameSideOrderMargin
            : oppositeSideOrderMargin)
        );
      } else {
        // If not target market, take maximum of both (conservative estimate)
        return (
          accumulator + Math.max(sameSideOrderMargin, oppositeSideOrderMargin)
        );
      }
    },
    0,
  );

  // Calculate available balance: total account value - cross initial margin req - all order margin
  const availableBalance = Math.max(
    0,
    totalAccountValue - crossInitialMarginReq - totalOrderMargin,
  );

  // Format and return
  return formatValue(availableBalance);
}
