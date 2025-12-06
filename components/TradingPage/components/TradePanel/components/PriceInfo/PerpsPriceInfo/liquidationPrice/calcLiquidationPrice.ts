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

// 类型定义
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

// 辅助函数定义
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

// 这些函数在下面有更准确的对应版本，这里删除重复定义

function _calculateClearingPrice(
  _userLimitPx: number | null,
  _midPrice: number,
  _size: number,
  _book: OrderBook,
  _isBuyOrder: boolean,
  _slippagePercent: number,
  _szDecimals: number,
): ClearingResult {
  // 根据订单方向选择订单簿的一边
  const orders = _isBuyOrder ? _book.asks : _book.bids;
  let totalNotional = 0;
  let filledSize = 0;

  // 计算默认价格（如果没有用户限价）
  const defaultPrice =
    _userLimitPx !== null && _userLimitPx !== undefined
      ? _userLimitPx
      : _calculateAdjustedPriceWithSlippage(
          _midPrice,
          _isBuyOrder,
          _slippagePercent,
          _szDecimals,
        );

  // 遍历订单簿，计算清算价格
  for (const order of orders) {
    const orderSize = order.sz;
    const orderPrice = order.px;

    // 检查价格是否超出用户限价
    if (_isBuyOrder ? orderPrice > defaultPrice : orderPrice < defaultPrice) {
      break;
    }

    // 如果这个订单能完全满足我们的需求
    if (filledSize + orderSize >= _size) {
      const remainingSize = _size - filledSize;
      totalNotional += remainingSize * orderPrice;
      return {
        orderNtl: totalNotional,
        clearingPx: orderPrice,
      };
    }

    // 部分填充这个订单
    filledSize += orderSize;
    totalNotional += orderSize * orderPrice;
  }

  // 如果订单簿不够，用默认价格填充剩余部分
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
  // 计算订单的名义价值
  let orderNotional = _floatSide * _orderSize;
  let rawUsd = _leverage.rawUsd || 0;

  // 处理反向仓位的情况
  if (_currentPosition !== 0 && orderNotional > 0 !== _currentPosition > 0) {
    const offsetAmount = Math.min(
      Math.abs(orderNotional),
      Math.abs(_currentPosition),
    );
    const offsetDirection = orderNotional < 0 ? -offsetAmount : offsetAmount;

    // 调整原始USD和订单名义价值
    rawUsd -=
      (rawUsd + _markPx * _currentPosition) *
      (offsetAmount / Math.abs(_currentPosition));
    orderNotional -= offsetDirection;
    _currentPosition += offsetDirection;
    rawUsd -= _markPx * offsetDirection;
  }

  // 处理同向仓位的情况 - 修复逻辑，使用 || 而不是 if
  if (!(_currentPosition !== 0 && orderNotional > 0 !== _currentPosition > 0)) {
    rawUsd += Math.abs(_markPx * orderNotional) / _leverage.value;
    _currentPosition += orderNotional;
    rawUsd -= _markPx * orderNotional;
  }

  // 如果仓位为0，设置rawUsd为0
  if (_currentPosition === 0) {
    rawUsd = 0;
  }

  // 调用核心清算价格计算函数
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
  // 直接调用核心清算价格计算函数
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
  // TODO: 实现逻辑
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

  // 如果 marginTableId <= 50，使用简单的配置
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
    // 否则从 meta.marginTables 中查找
    const marginTableEntry = _marginTables?.find(
      (item) => item[0] === _marginTableId,
    );
    marginTableConfig = marginTableEntry?.[1];
  }

  if (!marginTableConfig) return undefined;

  let maintenanceDeduction = 0;
  const tiers: MarginTier[] = [];

  // 遍历保证金层级配置
  for (let i = 0; i < marginTableConfig.marginTiers.length; i++) {
    const currentTier = marginTableConfig.marginTiers[i];
    const nextTier = marginTableConfig.marginTiers[i + 1];

    // 创建层级对象
    tiers.push({
      lowerBound: Number(currentTier.lowerBound),
      upperBound:
        typeof nextTier?.lowerBound !== 'undefined'
          ? Number(nextTier.lowerBound)
          : undefined,
      maxLeverage: currentTier.maxLeverage,
      maintenanceDeduction: maintenanceDeduction,
    });

    // 计算下一个层级的维护保证金扣除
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
  // TODO: 实现逻辑
  return true;
}

// 这些函数在下面有更准确的对应版本，这里删除重复定义

// 原始代码中的其他重要函数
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
  // 遍历所有保证金层级，找到匹配的层级
  for (const tier of _tiers) {
    if (
      _notional >= tier.lowerBound &&
      (tier.upperBound === undefined || _notional < tier.upperBound)
    ) {
      return tier;
    }
  }

  // 如果没有找到匹配的层级，返回默认层级并记录错误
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

  // 如果绝对仓位为0，返回null
  if (absPosition === 0) return null;

  // 找到对应的保证金层级
  const marginTier = _findMarginTierForNotional(tiers, totalNtlPos);

  // 计算账户价值，取最大值
  const accountValue = Math.max(
    liveAccountValue,
    totalNtlPos / Math.min(leverage, marginTier.maxLeverage),
  );

  let liquidationPrice = null;

  // 遍历所有保证金层级，计算清算价格
  for (const tier of tiers) {
    // 计算杠杆调整因子
    const leverageAdjustment =
      1 - floatSide / _calculateMaxLeverageMultiplier(tier.maxLeverage);

    // 计算清算价格
    const price =
      markPx -
      (floatSide *
        (accountValue -
          _calculateMaintenanceMarginDeduction(tier, totalNtlPos))) /
        absPosition /
        leverageAdjustment;

    // 检查价格是否有效
    if (price <= 0 || price > 1e15) continue;

    // 计算该价格下的名义价值
    const notionalAtPrice = price * absPosition;

    // 检查是否在当前层级范围内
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
  // 获取订单方向的浮动方向
  const { floatSide } = _getOrderSide(_isBuyOrder);

  // 确定滑点百分比，如果没有提供则使用默认值
  let slippage =
    _slippagePercent !== null && _slippagePercent !== undefined
      ? _slippagePercent / 100
      : 0.08;

  // 如果是卖单，限制最大滑点为 0.7
  if (!_isBuyOrder) {
    slippage = Math.min(slippage, 0.7);
  }

  // 计算调整后的价格
  const adjustedPrice = _midPrice * (1 + floatSide * slippage);

  // 使用精度函数进行向下取整
  return _roundToPrecision(adjustedPrice, _szDecimals);
}

function _roundToPrecision(_value: number, _szDecimals: number): number {
  // 对应原始代码中的 Ne 函数
  return Number(formatPerpsPrice(BigNumber(_value), _szDecimals, true));
}

function _calculateDecimalPlacesForValue(
  _value: number,
  _szDecimals: number,
  _isReduceOnly: boolean,
): number {
  // TODO: 实现逻辑 - 对应原始代码中的 De 函数
  return 0;
}

function _getMaxDecimalPlaces(_isReduceOnly: boolean): number {
  // TODO: 实现逻辑 - 对应原始代码中的 Me 函数
  return 0;
}

function _formatLiquidationPrice(
  _price: number | null,
  _szDecimals: number,
): string {
  // TODO: 实现逻辑 - 对应原始代码中的 ft 函数
  return 'N/A';
}

function _formatNumberWithDecimals(
  _value: number,
  _szDecimals: number,
): string {
  // TODO: 实现逻辑 - 对应原始代码中的 Be 函数
  return '';
}

function _formatNumberWithLocale(
  _value: number,
  _decimals: number,
  _useCompact: boolean = false,
): string {
  // TODO: 实现逻辑 - 对应原始代码中的 Ue 函数
  return '';
}

function _isInvalidNumber(_value: unknown): boolean {
  // TODO: 实现逻辑 - 对应原始代码中的 We 函数
  return false;
}

function _getSzDecimals(_coin: string, _universe: unknown[]): number {
  // TODO: 实现逻辑 - 对应原始代码中的 le 函数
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
    // 遍历所有订单簿层级
    for (const { px: price, sz: size } of bookLevels[side]) {
      // 累加数量和名义价值
      cumulativeSize += Number(size);
      cumulativeNotional += Number(price) * Number(size);

      // 创建订单对象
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

// 主函数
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
  // 解构 webData 中的数据
  const { assetPositions } = clearinghouseState;

  // 获取当前仓位
  const currentPosition = _getCurrentPosition(token.symbol, assetPositions);

  // 构建保证金层级
  const marginTiers = _buildMarginTiers(marginTableId, marginTables);

  const midPrice = assetCtx?.midPx;

  // 检查必要数据是否存在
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

  // 获取当前仓位大小
  const currentPositionSize = Number(currentPosition?.szi ?? 0);

  // 获取账户价值
  const accountValue =
    clearinghouseState?.crossMarginSummary?.accountValue ?? 0;

  // 获取维护保证金使用量
  const maintenanceMarginUsed =
    clearinghouseState?.crossMaintenanceMarginUsed ?? 0;

  // 获取订单方向的浮动方向
  const { floatSide } = _getOrderSide(isBuyOrder);

  // 计算实际订单大小（考虑仅减仓的情况）
  const actualOrderSize = isReduceOnly
    ? currentPositionSize * floatSide >= 0
      ? 0
      : Math.min(Math.abs(currentPositionSize), Number(size))
    : Number(size);

  // 计算总仓位
  const totalPosition = currentPositionSize + floatSide * actualOrderSize;
  const absTotalPosition = Math.abs(totalPosition);

  // 获取标记价格
  let markPrice = Number(assetCtx?.markPx ?? 0);

  // 如果有用户限价且价格条件满足，使用用户限价
  if (userLimitPx !== null && userLimitPx > markPrice !== isBuyOrder) {
    markPrice = userLimitPx;
  }

  // 计算账户价值（考虑维护保证金）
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

  // 获取数量精度
  const szDecimals = token.sizeDecimals;

  // 计算清算价格和订单名义价值
  const { clearingPx } = _calculateClearingPrice(
    userLimitPx,
    Number(midPrice),
    actualOrderSize,
    _buildOrderBook(book),
    isBuyOrder,
    slippagePercent,
    szDecimals,
  );

  // 计算总名义价值
  const totalNotional = clearingPx * absTotalPosition;

  // 获取总仓位的浮动方向
  const { floatSide: totalFloatSide } = _getOrderSide(totalPosition > 0);

  // 根据保证金类型计算清算价格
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

  // 格式化清算价格
  // const formattedLiquidationPrice = _formatLiquidationPrice(
  //   liquidationPrice,
  //   szDecimals,
  // );

  return {
    estimatedLiquidationPx: liquidationPrice,
    // explanation:
    //   formattedLiquidationPrice === 'N/A' ? '清算价格计算失败' : undefined,
  };
}

export { calculateLiquidationPrice };
