/**
 * Lighter Liquidation Price Calculation
 *
 * Liquidation price is the level at which the account's margin is insufficient to maintain the position, triggering forced liquidation.
 */

import {
  LighterPosition,
  LighterMarginMode,
  OrderBookDetail,
} from '@/services/lighter/types';
import {
  calculateLighterInitialMarginReq,
  calculateLighterUnrealizedPnl,
  convertMarginFractionToDecimal,
} from '@/services/OrderService/utils/calculateLighterAvailableToTrade';
import { isNil } from 'lodash-es';

/**
 * Core liquidation price calculation function
 *
 * Formula: liqPrice = markPrice + (availableMargin - maintenanceMargin) / (position * (maintenanceMarginFraction - sign))
 *
 * @param position Position object
 * @param markPrice Current mark price
 * @param marketInfo Market info (contains maintenance margin fraction, etc.)
 * @param availableMargin Available margin (cross mode: account value, isolated mode: allocated margin + unrealized PnL)
 * @param maintenanceMargin Maintenance margin
 * @returns Liquidation price, returns null if calculation is invalid
 */
function calculateLiquidationPriceCore(
  position: LighterPosition,
  markPrice: string,
  marketInfo: OrderBookDetail,
  availableMargin: number,
  maintenanceMargin: number,
): string | null {
  const positionSize = Number(position.position);
  const sign = position.sign; // 1 = long, -1 = short
  const maintenanceMarginFraction = convertMarginFractionToDecimal(
    marketInfo.maintenance_margin_fraction,
  );

  // Liquidation price calculation formula
  // Denominator: position * (maintenanceMarginFraction - sign)
  // Numerator: availableMargin - maintenanceMargin
  const denominator = positionSize * (maintenanceMarginFraction - sign);

  // If denominator is 0 or invalid, return null
  if (denominator === 0 || !isFinite(denominator)) {
    return null;
  }

  const liqPrice =
    Number(markPrice) + (availableMargin - maintenanceMargin) / denominator;

  // Validate liquidation price
  if (isNaN(liqPrice) || !isFinite(liqPrice) || liqPrice < 0) {
    return null;
  }

  // Boundary check:
  // - Long (sign === 1): liquidation price should be <= mark price (price drop causes liquidation)
  // - Short (sign === -1): liquidation price should be >= mark price (price rise causes liquidation)
  // If calculation result doesn't match expectation, return mark price
  if (
    (sign === 1 && liqPrice >= Number(markPrice)) ||
    (sign === -1 && liqPrice <= Number(markPrice))
  ) {
    return String(markPrice);
  }

  return String(liqPrice);
}

/**
 * Calculate liquidation price (main function)
 *
 * @param position Position object
 * @param markPrice Mark price (object, key is market_id)
 * @param marketInfos Market info (object, key is market_id)
 * @param crossAccountValue Cross margin account value (only needed for cross mode)
 * @param crossMaintenanceMargin Cross margin maintenance margin (only needed for cross mode)
 * @returns Liquidation price, returns null if calculation is invalid
 */
export function calculateLighterLiquidationPrice(
  position: LighterPosition,
  markPrices: Record<string, string>,
  marketInfos: Record<number, OrderBookDetail | undefined>,
  crossTotalAccountValue?: number | null,
  crossMaintenanceMarginReq?: number,
): string | null {
  const markPrice = markPrices[position.market_id] ?? 0;
  const marketInfo = marketInfos[position.market_id];

  if (!marketInfo) {
    return null;
  }

  // Choose different calculation method based on margin mode
  if (position.margin_mode === LighterMarginMode.CROSS) {
    // Cross mode: use cross margin account value and cross maintenance margin
    if (isNil(crossTotalAccountValue) || isNil(crossMaintenanceMarginReq)) {
      return null;
    }

    return calculateLiquidationPriceCore(
      position,
      markPrice,
      marketInfo,
      crossTotalAccountValue,
      crossMaintenanceMarginReq,
    );
  } else {
    // Isolated mode: use allocated margin + unrealized PnL as available margin
    const allocatedMargin = Number(position.allocated_margin);
    const unrealizedPnl = calculateLighterUnrealizedPnl(
      position,
      Number(markPrice),
    );
    const availableMargin = allocatedMargin + unrealizedPnl;

    // Calculate maintenance margin
    const maintenanceMargin = calculateLighterInitialMarginReq(
      Math.abs(Number(position.position)),
      Number(markPrice),
      marketInfo.maintenance_margin_fraction,
    );

    return calculateLiquidationPriceCore(
      position,
      markPrice,
      marketInfo,
      availableMargin,
      maintenanceMargin,
    );
  }
}
