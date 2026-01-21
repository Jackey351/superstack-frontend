import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { isValidNumber } from '@/lib/isValidNumber';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { LeverageType, TokenView } from '@/services/OrderService/types';
import {
  MetaAndAssetCtxsResponse,
  AssetCtxsWsEvent,
  L2BookWsEvent,
  WebData2WsEvent,
} from '@nktkas/hyperliquid';
import BigNumber from 'bignumber.js';

// Type definitions
interface MarginTier {
  lowerBound: number;
  upperBound?: number;
  maxLeverage: number;
  maintenanceDeduction: number;
}

interface MarginTableConfig {
  description: string;
  marginTiers: Array<{
    lowerBound: string;
    maxLeverage: number;
  }>;
}

interface OrderSide {
  name: string;
  side: string;
  floatSide: number;
}

interface ClearingResult {
  orderNtl: number;
  clearingPx: number;
}

interface LiquidationCalculationParams {
  markPx: number;
  floatSide: number;
  liveAccountValue: number;
  totalNtlPos: number;
  absPosition: number;
  leverage: number;
  tiers: MarginTier[];
}

interface BookOrder {
  px: number;
  sz: number;
  cumSz: number;
  cumNtl: number;
}

interface OrderBook {
  bids: BookOrder[];
  asks: BookOrder[];
}

// Helper function definitions
function _getOrderSide(_isBuyOrder: boolean): OrderSide {
  return _isBuyOrder
    ? {
        name: 'Long',
        side: 'Bid',
        floatSide: 1,
      }
    : {
        name: 'Short',
        side: 'Ask',
        floatSide: -1,
      };
}

// These functions have more accurate versions below, duplicate definitions removed here

function _calculateClearingPrice(
  _userLimitPx: number | null,
  _midPrice: number,
  _size: number,
  _book: OrderBook,
  _isBuyOrder: boolean,
  _slippagePercent: number,
  _szDecimals: number,
): ClearingResult {
  // Select one side of the order book based on order direction
  const orders = _isBuyOrder ? _book.asks : _book.bids;
  let totalNotional = 0;
  let filledSize = 0;

  // Calculate default price (if no user limit price)
  const defaultPrice =
    _userLimitPx !== null && _userLimitPx !== undefined
      ? _userLimitPx
      : _calculateAdjustedPriceWithSlippage(
          _midPrice,
          _isBuyOrder,
          _slippagePercent,
          _szDecimals,
        );

  // Iterate through order book to calculate clearing price
  for (const order of orders) {
    const orderSize = order.sz;
    const orderPrice = order.px;

    // Check if price exceeds user limit price
    if (_isBuyOrder ? orderPrice > defaultPrice : orderPrice < defaultPrice) {
      break;
    }

    // If this order can fully satisfy our needs
    if (filledSize + orderSize >= _size) {
      const remainingSize = _size - filledSize;
      totalNotional += remainingSize * orderPrice;
      return {
        orderNtl: totalNotional,
        clearingPx: orderPrice,
      };
    }

    // Partially fill this order
    filledSize += orderSize;
    totalNotional += orderSize * orderPrice;
  }

  // If order book is insufficient, fill remaining with default price
  return {
    orderNtl: totalNotional + (_size - filledSize) * defaultPrice,
    clearingPx: defaultPrice,
  };
}

function _calculateIsolatedLiquidationPrice(
  _markPx: number,
  _floatSide: number,
  _leverage: { type: LeverageType; value: number; rawUsd: number | undefined },
  _currentPosition: number,
  _orderSize: number,
  _orderNotional: number,
  _totalPosition: number,
  _tiers: MarginTier[],
): number | null {
  // Calculate the notional value of the order
  let orderNotional = _floatSide * _orderSize;
  let rawUsd = _leverage.rawUsd || 0;

  // Handle opposite position case
  if (_currentPosition !== 0 && orderNotional > 0 !== _currentPosition > 0) {
    const offsetAmount = Math.min(
      Math.abs(orderNotional),
      Math.abs(_currentPosition),
    );
    const offsetDirection = orderNotional < 0 ? -offsetAmount : offsetAmount;

    // Adjust raw USD and order notional value
    rawUsd -=
      (rawUsd + _markPx * _currentPosition) *
      (offsetAmount / Math.abs(_currentPosition));
    orderNotional -= offsetDirection;
    _currentPosition += offsetDirection;
    rawUsd -= _markPx * offsetDirection;
  }

  // Handle same direction position case - fix logic, use || instead of if
  if (!(_currentPosition !== 0 && orderNotional > 0 !== _currentPosition > 0)) {
    rawUsd += Math.abs(_markPx * orderNotional) / _leverage.value;
    _currentPosition += orderNotional;
    rawUsd -= _markPx * orderNotional;
  }

  // If position is 0, set rawUsd to 0
  if (_currentPosition === 0) {
    rawUsd = 0;
  }

  // Call core liquidation price calculation function
  return _calculateLiquidationPriceCore({
    markPx: _markPx,
    floatSide: _totalPosition > 0 ? 1 : -1,
    liveAccountValue: _totalPosition * _markPx + rawUsd,
    totalNtlPos: _orderNotional,
    absPosition: Math.abs(_totalPosition),
    leverage: _leverage.value,
    tiers: _tiers,
  });
}

function _calculateCrossLiquidationPrice(
  _markPx: number,
  _floatSide: number,
  _liveAccountValue: number,
  _totalNtlPos: number,
  _absPosition: number,
  _leverage: number,
  _tiers: MarginTier[],
): number | null {
  // Directly call core liquidation price calculation function
  return _calculateLiquidationPriceCore({
    markPx: _markPx,
    floatSide: _floatSide,
    liveAccountValue: _liveAccountValue,
    totalNtlPos: _totalNtlPos,
    absPosition: _absPosition,
    leverage: _leverage,
    tiers: _tiers,
  });
}

function _getAssetIndex(_coin: string, _universe: unknown[]): number {
  // TODO: Implement logic
  return 0;
}

function _getCurrentPosition(
  _coin: string,
  _assetPositions: WebData2WsEvent['clearinghouseState']['assetPositions'],
) {
  return _assetPositions.find((position) => position.position.coin === _coin)
    ?.position;
}

function _buildMarginTiers(
  _marginTableId: number,
  _marginTables: MetaAndAssetCtxsResponse['0']['marginTables'],
): MarginTier[] | undefined {
  if (!_marginTableId) return undefined;

  let marginTableConfig: MarginTableConfig | undefined;

  // If marginTableId <= 50, use simple configuration
  if (_marginTableId <= 50) {
    marginTableConfig = {
      description: '',
      marginTiers: [
        {
          lowerBound: '0',
          maxLeverage: _marginTableId,
        },
      ],
    };
  } else {
    // Otherwise look up from meta.marginTables
    const marginTableEntry = _marginTables?.find(
      (item) => item[0] === _marginTableId,
    );
    marginTableConfig = marginTableEntry?.[1];
  }

  if (!marginTableConfig) return undefined;

  let maintenanceDeduction = 0;
  const tiers: MarginTier[] = [];

  // Iterate through margin tier configuration
  for (let i = 0; i < marginTableConfig.marginTiers.length; i++) {
    const currentTier = marginTableConfig.marginTiers[i];
    const nextTier = marginTableConfig.marginTiers[i + 1];

    // Create tier object
    tiers.push({
      lowerBound: Number(currentTier.lowerBound),
      upperBound:
        typeof nextTier?.lowerBound !== 'undefined'
          ? Number(nextTier.lowerBound)
          : undefined,
      maxLeverage: currentTier.maxLeverage,
      maintenanceDeduction: maintenanceDeduction,
    });

    // Calculate maintenance margin deduction for next tier
    if (nextTier) {
      maintenanceDeduction +=
        Number(nextTier.lowerBound) *
        (1 / _calculateMaxLeverageMultiplier(nextTier.maxLeverage) -
          1 / _calculateMaxLeverageMultiplier(currentTier.maxLeverage));
    }
  }

  return tiers;
}

function _isValidCoin(_coin: string): boolean {
  // TODO: Implement logic
  return true;
}

// These functions have more accurate versions below, duplicate definitions removed here

// Other important functions from original code
function _calculateMaintenanceMarginDeduction(
  _tier: MarginTier,
  _notional: number,
): number {
  return (
    _notional / _calculateMaxLeverageMultiplier(_tier.maxLeverage) -
    _tier.maintenanceDeduction
  );
}

function _findMarginTierForNotional(
  _tiers: MarginTier[],
  _notional: number,
): MarginTier {
  // Iterate through all margin tiers to find matching tier
  for (const tier of _tiers) {
    if (
      _notional >= tier.lowerBound &&
      (tier.upperBound === undefined || _notional < tier.upperBound)
    ) {
      return tier;
    }
  }

  // If no matching tier found, return default tier and log error
  console.error('unable to find margin tier', _tiers, _notional);
  return {
    lowerBound: 0,
    maxLeverage: 50,
    maintenanceDeduction: 0,
  };
}

function _calculateMaxLeverageMultiplier(_leverage: number): number {
  return 2 * _leverage;
}

function _calculateLiquidationPriceCore(
  _params: LiquidationCalculationParams,
): number | null {
  const {
    markPx,
    floatSide,
    liveAccountValue,
    totalNtlPos,
    absPosition,
    leverage,
    tiers,
  } = _params;

  // If absolute position is 0, return null
  if (absPosition === 0) return null;

  // Find corresponding margin tier
  const marginTier = _findMarginTierForNotional(tiers, totalNtlPos);

  // Calculate account value, take maximum
  const accountValue = Math.max(
    liveAccountValue,
    totalNtlPos / Math.min(leverage, marginTier.maxLeverage),
  );

  let liquidationPrice = null;

  // Iterate through all margin tiers to calculate liquidation price
  for (const tier of tiers) {
    // Calculate leverage adjustment factor
    const leverageAdjustment =
      1 - floatSide / _calculateMaxLeverageMultiplier(tier.maxLeverage);

    // Calculate liquidation price
    const price =
      markPx -
      (floatSide *
        (accountValue -
          _calculateMaintenanceMarginDeduction(tier, totalNtlPos))) /
        absPosition /
        leverageAdjustment;

    // Check if price is valid
    if (price <= 0 || price > 1e15) continue;

    // Calculate notional value at this price
    const notionalAtPrice = price * absPosition;

    // Check if within current tier range
    if (
      notionalAtPrice >= tier.lowerBound &&
      (tier.upperBound === undefined || notionalAtPrice < tier.upperBound)
    ) {
      liquidationPrice = price;
      break;
    }
  }

  return liquidationPrice;
}

function _calculateAdjustedPriceWithSlippage(
  _midPrice: number,
  _isBuyOrder: boolean,
  _slippagePercent: number,
  _szDecimals: number,
): number {
  // Get float direction based on order direction
  const { floatSide } = _getOrderSide(_isBuyOrder);

  // Determine slippage percentage, use default if not provided
  let slippage =
    _slippagePercent !== null && _slippagePercent !== undefined
      ? _slippagePercent / 100
      : 0.08;

  // If sell order, limit max slippage to 0.7
  if (!_isBuyOrder) {
    slippage = Math.min(slippage, 0.7);
  }

  // Calculate adjusted price
  const adjustedPrice = _midPrice * (1 + floatSide * slippage);

  // Round down using precision function
  return _roundToPrecision(adjustedPrice, _szDecimals);
}

function _roundToPrecision(_value: number, _szDecimals: number): number {
  // Corresponds to Ne function in original code
  return Number(formatPerpsPrice(BigNumber(_value), _szDecimals, true));
}

function _calculateDecimalPlacesForValue(
  _value: number,
  _szDecimals: number,
  _isReduceOnly: boolean,
): number {
  // TODO: Implement logic - corresponds to De function in original code
  return 0;
}

function _getMaxDecimalPlaces(_isReduceOnly: boolean): number {
  // TODO: Implement logic - corresponds to Me function in original code
  return 0;
}

function _formatLiquidationPrice(
  _price: number | null,
  _szDecimals: number,
): string {
  // TODO: Implement logic - corresponds to ft function in original code
  return 'N/A';
}

function _formatNumberWithDecimals(
  _value: number,
  _szDecimals: number,
): string {
  // TODO: Implement logic - corresponds to Be function in original code
  return '';
}

function _formatNumberWithLocale(
  _value: number,
  _decimals: number,
  _useCompact: boolean = false,
): string {
  // TODO: Implement logic - corresponds to Ue function in original code
  return '';
}

function _isInvalidNumber(_value: unknown): boolean {
  // TODO: Implement logic - corresponds to We function in original code
  return false;
}

function _getSzDecimals(_coin: string, _universe: unknown[]): number {
  // TODO: Implement logic - corresponds to le function in original code
  return 0;
}

function _buildOrderBook(bookLevels: {
  bids: L2BookWsEvent['levels'][number];
  asks: L2BookWsEvent['levels'][number];
}): OrderBook {
  let cumulativeSize = 0;
  let cumulativeNotional = 0;

  const orderBook: OrderBook = {
    bids: [],
    asks: [],
  };

  (['bids', 'asks'] as const).forEach((side) => {
    // Iterate through all order book levels
    for (const { px: price, sz: size } of bookLevels[side]) {
      // Accumulate size and notional value
      cumulativeSize += Number(size);
      cumulativeNotional += Number(price) * Number(size);

      // Create order object
      const order: BookOrder = {
        px: Number(price),
        sz: Number(size),
        cumSz: cumulativeSize,
        cumNtl: cumulativeNotional,
      };

      orderBook[side].push(order);
    }
  });

  return orderBook;
}

// Main function
function calculateLiquidationPrice({
  token,
  clearinghouseState,
  leverage,
  size,
  userLimitPx,
  isBuyOrder,
  book,
  isReduceOnly,
  slippagePercent,
  marginTableId,
  marginTables,
  assetCtx,
}: {
  token: TokenView;
  clearinghouseState: HyperliquidUserData['clearinghouseState'];
  assetCtx: AssetCtxsWsEvent['ctxs'][number] | null;
  marginTableId: number;
  marginTables: MetaAndAssetCtxsResponse['0']['marginTables'];
  leverage: {
    type: LeverageType;
    value: number;
    rawUsd: number | undefined;
  };
  size: string;
  userLimitPx: number | null;
  isBuyOrder: boolean;
  book: {
    bids: L2BookWsEvent['levels'][number];
    asks: L2BookWsEvent['levels'][number];
  };
  isReduceOnly: boolean;
  slippagePercent: number;
}) {
  // Destructure data from webData
  const { assetPositions } = clearinghouseState;

  // Get current position
  const currentPosition = _getCurrentPosition(token.symbol, assetPositions);

  // Build margin tiers
  const marginTiers = _buildMarginTiers(marginTableId, marginTables);

  const midPrice = assetCtx?.midPx;

  // Check if required data exists
  if (
    !isValidNumber(size) ||
    midPrice === undefined ||
    midPrice === null ||
    assetCtx === undefined ||
    book === null ||
    marginTiers === undefined ||
    leverage === null
  ) {
    // console.log(
    //   'Missing data for liquidation px, returning null',
    //   midPrice,
    //   assetCtx,
    //   book,
    //   marginTableId,
    //   marginTiers,
    //   leverage,
    //   assetIndex,
    // );
    return null;
  }

  // Get current position size
  const currentPositionSize = Number(currentPosition?.szi ?? 0);

  // Get account value
  const accountValue =
    clearinghouseState?.crossMarginSummary?.accountValue ?? 0;

  // Get maintenance margin used
  const maintenanceMarginUsed =
    clearinghouseState?.crossMaintenanceMarginUsed ?? 0;

  // Get float direction based on order direction
  const { floatSide } = _getOrderSide(isBuyOrder);

  // Calculate actual order size (considering reduce-only case)
  const actualOrderSize = isReduceOnly
    ? currentPositionSize * floatSide >= 0
      ? 0
      : Math.min(Math.abs(currentPositionSize), Number(size))
    : Number(size);

  // Calculate total position
  const totalPosition = currentPositionSize + floatSide * actualOrderSize;
  const absTotalPosition = Math.abs(totalPosition);

  // Get mark price
  let markPrice = Number(assetCtx?.markPx ?? 0);

  // If user limit price exists and price condition is met, use user limit price
  if (userLimitPx !== null && userLimitPx > markPrice !== isBuyOrder) {
    markPrice = userLimitPx;
  }

  // Calculate account value (considering maintenance margin)
  const liveAccountValue =
    Number(accountValue) -
    Number(maintenanceMarginUsed) +
    _calculateMaintenanceMarginDeduction(
      _findMarginTierForNotional(
        marginTiers,
        Math.abs(currentPositionSize) * markPrice,
      ),
      Math.abs(currentPositionSize) * markPrice,
    );

  // Get size decimals
  const szDecimals = token.sizeDecimals;

  // Calculate clearing price and order notional value
  const { clearingPx } = _calculateClearingPrice(
    userLimitPx,
    Number(midPrice),
    actualOrderSize,
    _buildOrderBook(book),
    isBuyOrder,
    slippagePercent,
    szDecimals,
  );

  // Calculate total notional value
  const totalNotional = clearingPx * absTotalPosition;

  // Get float direction based on total position
  const { floatSide: totalFloatSide } = _getOrderSide(totalPosition > 0);

  // Calculate liquidation price based on margin type
  let liquidationPrice: number | null;

  if (leverage.type === LeverageType.ISOLATED) {
    liquidationPrice = _calculateIsolatedLiquidationPrice(
      markPrice,
      floatSide,
      leverage,
      currentPositionSize,
      actualOrderSize,
      totalNotional,
      totalPosition,
      marginTiers,
    );
  } else {
    liquidationPrice = _calculateCrossLiquidationPrice(
      markPrice,
      totalFloatSide,
      liveAccountValue,
      totalNotional,
      absTotalPosition,
      leverage.value,
      marginTiers,
    );
  }

  // Format liquidation price
  // const formattedLiquidationPrice = _formatLiquidationPrice(
  //   liquidationPrice,
  //   szDecimals,
  // );

  return {
    estimatedLiquidationPx: liquidationPrice,
    // explanation:
    //   formattedLiquidationPrice === 'N/A' ? 'Liquidation price calculation failed' : undefined,
  };
}

export { calculateLiquidationPrice };
