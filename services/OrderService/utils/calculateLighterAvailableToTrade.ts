/**
 * 计算某个 token 的可用交易余额 (Available to Trade)
 *
 * 这个函数用于计算在考虑所有持仓和订单后，某个特定市场的可用交易余额。
 * 可用余额 = 总账户价值 - 全仓初始保证金需求 - 所有市场的订单保证金
 *
 * 参数说明：
 * - markets: 市场信息对象
 * - prices: 价格对象（mark prices）
 * - positions: 持仓信息对象
 * - orders: 订单信息对象
 * - totalAccountValue: 总账户价值 = 全仓保证金 + 全仓未实现盈亏
 *   - 全仓保证金 = 总保证金 - 逐仓保证金
 *   - 全仓未实现盈亏 = 所有全仓持仓的未实现盈亏总和
 * - crossInitialMarginReq: 全仓初始保证金需求 = 所有全仓持仓的初始保证金需求总和
 * - targetMarketId: 目标市场ID（当前市场ID）
 * - isOrderShort: 订单方向是否为做空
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
 * 计算订单保证金的返回值
 */
interface OrderMarginResult {
  sameSideOrderMargin: number; // 同向订单保证金（与持仓方向相同）
  oppositeSideOrderMargin: number; // 反向订单保证金（与持仓方向相反）
}

/**
 * 将保证金分数转换为小数
 * 例如：500 -> 0.05 (因为 500/10000 = 0.05)
 *
 * @param marginFraction 保证金分数（例如 500 表示 5%）
 * @returns 保证金比例（小数形式，例如 0.05）
 */
export function convertMarginFractionToDecimal(marginFraction: number): number {
  return marginFraction / 10000;
}

/**
 * 保证金模式常量
 */
const MARGIN_MODE = {
  CROSS: 0, // 全仓模式
  ISOLATED: 1, // 逐仓模式
} as const;

/**
 * 过滤有效订单（非 reduce_only 且类型为 Limit/StopLossLimit/TakeProfitLimit）
 *
 * @param order 订单
 * @returns 是否为有效订单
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
 * 计算未实现盈亏（Unrealized PnL）
 *
 * @param position 持仓信息
 * @param currentPrice 当前价格
 * @returns 未实现盈亏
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
 * 根据条件分组数组
 *
 * @param array 要分组的数组
 * @param predicate 分组条件函数
 * @returns 返回 [满足条件的数组, 不满足条件的数组]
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
 * 计算同向和反向订单价值
 *
 * @param orders 订单列表
 * @param isShortPosition 持仓是否为做空（true 表示做空）
 * @returns 同向和反向订单价值
 */
function calculateOrderValues(
  orders: LighterOrder[],
  isShortPosition: boolean,
): {
  sameSideOrderValue: number;
  oppositeSideOrderValue: number;
} {
  // 过滤有效订单
  const validOrders = orders.filter(isValidOrderForMarginCalculation);

  // 根据 is_ask 分组：asks（卖单）和 bids（买单）
  const [asks, bids] = partition(validOrders, (order) => order.is_ask);

  // 计算卖单总价值（asks）
  const askValue = asks.reduce(
    (sum, order) =>
      sum + Number(order.remaining_base_amount) * Number(order.price),
    0,
  );

  // 计算买单总价值（bids）
  const bidValue = bids.reduce(
    (sum, order) =>
      sum + Number(order.remaining_base_amount) * Number(order.price),
    0,
  );

  // 如果持仓是做空，则卖单是同向，买单是反向
  // 如果持仓是做多，则买单是同向，卖单是反向
  return {
    sameSideOrderValue: isShortPosition ? askValue : bidValue,
    oppositeSideOrderValue: isShortPosition ? bidValue : askValue,
  };
}

/**
 * 计算订单保证金（Yve 函数）
 *
 * @param marginFraction 保证金比例（小数形式）
 * @param price 当前价格
 * @param orders 订单列表
 * @param position 持仓信息
 * @returns 同向和反向订单保证金
 */
function calculateOrderMargin(
  marginFraction: number,
  price: string,
  orders: LighterOrder[],
  position: LighterPosition | undefined,
): OrderMarginResult {
  // 计算同向和反向订单价值
  const { sameSideOrderValue, oppositeSideOrderValue } = calculateOrderValues(
    orders,
    position?.sign === -1, // -1 表示做空
  );

  // 计算同向订单保证金
  const sameSideOrderMargin = sameSideOrderValue * marginFraction;

  // 计算反向订单保证金
  let oppositeSideOrderMargin = oppositeSideOrderValue * marginFraction;

  // 如果没有持仓，直接返回
  if (!position?.position) {
    return {
      sameSideOrderMargin,
      oppositeSideOrderMargin,
    };
  }

  // 计算持仓价值
  const positionSize =
    typeof position.position === 'string'
      ? Number(position.position)
      : position.position;
  const positionValue = positionSize * Number(price);

  // 根据保证金模式调整反向订单保证金
  if (position.margin_mode === MARGIN_MODE.CROSS) {
    // 全仓模式：反向订单保证金减去 2 倍持仓价值 * 保证金比例
    oppositeSideOrderMargin -= 2 * positionValue * marginFraction;
  } else {
    // 逐仓模式：反向订单保证金减去持仓价值 * 保证金比例 + 已分配保证金 + 未实现盈亏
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
 * 格式化或舍入函数（对应 Or 函数）
 * 使用 BigNumber 进行舍入，默认保留 2 位小数，向下舍入
 *
 * @param value 需要格式化的值
 * @param decimalPlaces 保留的小数位数，默认为 2
 * @returns 格式化后的值
 */
function formatValue(value: number, decimalPlaces: number = 2): number {
  return BigNumber(value)
    .decimalPlaces(decimalPlaces, BigNumber.ROUND_DOWN)
    .toNumber();
}

/**
 * 计算初始保证金需求
 * 用于计算某个持仓的初始保证金需求
 *
 * @param positionSize 持仓大小
 * @param price 当前价格
 * @param initialMarginFraction 初始保证金分数
 * @returns 初始保证金需求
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
 * 计算全仓初始保证金需求
 * 计算所有全仓持仓的初始保证金需求总和
 *
 * @param crossPositions 全仓持仓信息对象（margin_mode === CROSS）
 * @param markPrices 价格对象，键为市场ID，值为 mark price
 * @returns 全仓初始保证金需求总和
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
 * 计算全仓未实现盈亏
 * 计算所有全仓持仓的未实现盈亏总和
 *
 * @param crossPositions 全仓持仓信息对象（margin_mode === CROSS）
 * @param markPrices 价格对象，键为市场ID，值为 mark price
 * @returns 全仓未实现盈亏总和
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
 * 计算逐仓保证金总和
 * 计算所有逐仓持仓的已分配保证金总和
 *
 * @param isolatedPositions 逐仓持仓信息对象（margin_mode !== CROSS）
 * @returns 逐仓保证金总和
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
 * 计算总账户价值
 * 总账户价值 = 全仓保证金 + 全仓未实现盈亏
 * 全仓保证金 = 总保证金 - 逐仓保证金
 *
 * @param totalCollateral 总保证金（portfolioStats?.collateral）
 * @param isolatedCollateral 逐仓保证金总和
 * @param crossUnrealizedPnl 全仓未实现盈亏总和
 * @returns 总账户价值，如果任何输入为 null 则返回 null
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
 * 选择用于订单保证金计算的 mark prices（对应 K5 函数）
 *
 * 返回一个对象，包含所有需要计算订单保证金的市场及其 mark_price：
 * - 有持仓的市场
 * - 有活跃订单的市场
 * - 当前市场（即使没有持仓和订单）
 *
 * @param activeOrders 活跃订单对象，键为市场ID（字符串），值为订单数组
 * @param positions 持仓信息对象，键为市场ID（字符串），值为持仓详情
 * @param currentMarketId 当前市场ID
 * @param perpsMarketsStats 市场统计数据对象，键为市场ID（字符串），值为市场统计信息
 * @returns mark prices 对象，键为市场ID（字符串），值为 mark_price（字符串）
 */
export function calculateLighterOrderMarginMarkPrices(
  activeOrders: Record<string, LighterOrder[]>,
  positions: Record<string, LighterPosition>,
  currentMarketId: number,
  perpsMarketsStats: Record<string, LighterPerpsMarketStats | undefined>,
): Record<string, string> {
  const result: Record<string, string> = {};

  // 遍历所有市场统计数据
  Object.entries(perpsMarketsStats).forEach(([marketIdStr, marketStats]) => {
    if (!marketStats?.mark_price) {
      return;
    }

    const marketId = Number(marketIdStr);
    const hasPosition = !!positions[marketIdStr]?.position;
    const hasActiveOrders = !!(activeOrders[marketIdStr]?.length ?? 0);
    const isCurrentMarket = marketId === currentMarketId;

    // 如果满足任一条件，则包含该市场的 mark_price
    if (hasPosition || hasActiveOrders || isCurrentMarket) {
      result[marketIdStr] = marketStats.mark_price;
    }
  });

  return result;
}

/**
 * 计算某个 token 的可用交易余额
 *
 * @param markets 市场信息对象，键为市场ID，值为市场详情
 * @param prices 价格对象，键为市场ID，值为价格（mark prices）
 * @param positions 持仓信息对象，键为市场ID，值为持仓详情
 * @param orders 订单信息对象，键为市场ID，值为订单数组
 * @param totalAccountValue 总账户价值（全仓保证金 + 全仓未实现盈亏）
 *   - 全仓保证金 = 总保证金 - 逐仓保证金
 *   - 全仓未实现盈亏 = 所有全仓持仓的未实现盈亏总和
 * @param crossInitialMarginReq 全仓初始保证金需求
 *   - 所有全仓持仓的初始保证金需求总和
 * @param targetMarketId 目标市场ID（要计算可用余额的市场，即当前市场ID）
 * @param isOrderShort 订单方向是否为做空
 *   - 如果表单类型是 "closePosition" 且当前市场有持仓，则：
 *     - 持仓 sign === 1（做多）时，关闭是做空，返回 true
 *     - 持仓 sign === -1（做空）时，关闭是做多，返回 false
 *   - 否则返回用户选择的订单方向（Short = true, Long = false）
 * @returns 可用交易余额，如果输入无效则返回 null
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
  // 如果总账户价值或全仓初始保证金需求为 null，或者持仓信息不存在，返回 null
  if (
    totalAccountValue === null ||
    crossInitialMarginReq === null ||
    !positions
  ) {
    return null;
  }

  // 计算所有市场的订单保证金总和
  const totalOrderMargin = Object.entries(markets).reduce(
    (accumulator, [marketIdStr, marketInfo]) => {
      const marketId = Number(marketIdStr);
      const position = positions[marketId];
      const isShortPosition = position?.sign === -1; // 持仓方向：-1 表示做空
      const price = prices[marketId] ?? 0;

      // 获取初始保证金比例（小数形式）
      // 处理 initial_margin_fraction 可能是字符串或数字的情况
      const marginFractionValue =
        typeof position?.initial_margin_fraction === 'string'
          ? Number(position.initial_margin_fraction) * 100
          : typeof position?.initial_margin_fraction === 'number'
            ? position?.initial_margin_fraction * 100
            : (marketInfo?.default_initial_margin_fraction ?? 0);
      const marginFraction =
        convertMarginFractionToDecimal(marginFractionValue);

      // 获取该市场的订单列表
      const marketOrders = orders[marketId] ?? [];

      // 如果没有持仓且没有订单，跳过
      if (!position?.position && marketOrders.length === 0) {
        return accumulator;
      }

      // 计算同向和反向订单保证金
      const { sameSideOrderMargin, oppositeSideOrderMargin } =
        calculateOrderMargin(marginFraction, price, marketOrders, position);

      // 如果是目标市场，根据订单方向选择对应的保证金
      if (marketId === targetMarketId) {
        // 如果订单方向与持仓方向相同，使用同向保证金；否则使用反向保证金
        // isOrderShort: true 表示做空，false 表示做多
        // isShortPosition: true 表示持仓是做空（sign === -1）
        return (
          accumulator +
          (isOrderShort === isShortPosition
            ? sameSideOrderMargin
            : oppositeSideOrderMargin)
        );
      } else {
        // 如果不是目标市场，取两者中的最大值（保守估计）
        return (
          accumulator + Math.max(sameSideOrderMargin, oppositeSideOrderMargin)
        );
      }
    },
    0,
  );

  // 计算可用余额：总账户价值 - 全仓初始保证金需求 - 所有订单保证金
  const availableBalance = Math.max(
    0,
    totalAccountValue - crossInitialMarginReq - totalOrderMargin,
  );

  // 格式化并返回
  return formatValue(availableBalance);
}
