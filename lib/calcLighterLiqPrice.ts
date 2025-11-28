/**
 * Lighter 清算价格计算
 *
 * 清算价格是指当价格达到该水平时，账户的保证金不足以维持持仓，将被强制平仓。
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
 * 核心清算价格计算函数
 *
 * 公式：liqPrice = markPrice + (availableMargin - maintenanceMargin) / (position * (maintenanceMarginFraction - sign))
 *
 * @param position 持仓对象
 * @param markPrice 当前标记价格
 * @param marketInfo 市场信息（包含维持保证金比例等）
 * @param availableMargin 可用保证金（全仓模式：账户价值，逐仓模式：分配保证金 + 未实现盈亏）
 * @param maintenanceMargin 维持保证金
 * @returns 清算价格，如果计算无效则返回 null
 */
function calculateLiquidationPriceCore(
  position: LighterPosition,
  markPrice: string,
  marketInfo: OrderBookDetail,
  availableMargin: number,
  maintenanceMargin: number,
): string | null {
  const positionSize = Number(position.position);
  const sign = position.sign; // 1 = 做多, -1 = 做空
  const maintenanceMarginFraction = convertMarginFractionToDecimal(
    marketInfo.maintenance_margin_fraction,
  );

  // 清算价格计算公式
  // 分母：position * (maintenanceMarginFraction - sign)
  // 分子：availableMargin - maintenanceMargin
  const denominator = positionSize * (maintenanceMarginFraction - sign);

  // 如果分母为0或无效，返回null
  if (denominator === 0 || !isFinite(denominator)) {
    return null;
  }

  const liqPrice =
    Number(markPrice) + (availableMargin - maintenanceMargin) / denominator;

  // 验证清算价格的有效性
  if (isNaN(liqPrice) || !isFinite(liqPrice) || liqPrice < 0) {
    return null;
  }

  // 边界检查：
  // - 做多（sign === 1）：清算价格应该 <= 标记价格（价格下跌导致清算）
  // - 做空（sign === -1）：清算价格应该 >= 标记价格（价格上涨导致清算）
  // 如果计算结果不符合预期，返回标记价格
  if (
    (sign === 1 && liqPrice >= Number(markPrice)) ||
    (sign === -1 && liqPrice <= Number(markPrice))
  ) {
    return String(markPrice);
  }

  return String(liqPrice);
}

/**
 * 计算清算价格（主函数）
 *
 * @param position 持仓对象
 * @param markPrice 标记价格（对象，key为market_id）
 * @param marketInfos 市场信息（对象，key为market_id）
 * @param crossAccountValue 全仓账户价值（仅全仓模式需要）
 * @param crossMaintenanceMargin 全仓维持保证金（仅全仓模式需要）
 * @returns 清算价格，如果计算无效则返回 null
 */
export function calculateLighterLiquidationPrice(
  position: LighterPosition,
  markPrices: Record<string, string>,
  marketInfos: Record<number, OrderBookDetail | undefined>,
  crossTotalAccountValue?: number | null,
  crossMaintenanceMarginReq?: number,
): string | null {
  console.log('crossTotalAccountValue: ', crossTotalAccountValue);
  console.log('crossMaintenanceMarginReq: ', crossMaintenanceMarginReq);
  const markPrice = markPrices[position.market_id] ?? 0;
  const marketInfo = marketInfos[position.market_id];

  if (!marketInfo) {
    return null;
  }

  // 根据保证金模式选择不同的计算方式
  if (position.margin_mode === LighterMarginMode.CROSS) {
    // 全仓模式：使用全仓账户价值和全仓维持保证金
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
    // 逐仓模式：使用分配的保证金 + 未实现盈亏 作为可用保证金
    const allocatedMargin = Number(position.allocated_margin);
    const unrealizedPnl = calculateLighterUnrealizedPnl(
      position,
      Number(markPrice),
    );
    const availableMargin = allocatedMargin + unrealizedPnl;

    // 计算维持保证金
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
