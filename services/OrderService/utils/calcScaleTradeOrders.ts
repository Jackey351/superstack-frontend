import BigNumber from 'bignumber.js';
import { formatPerpsPrice, formatPerpsSize } from '@/lib/perpsPriceFormatter';

export interface ICalcScaleTradeOrdersParams {
  totalOrders: BigNumber;
  sizeSkew: BigNumber;
  startInUSD: BigNumber;
  endInUSD: BigNumber;
  leverage: BigNumber;
  payAmountInUSD: BigNumber;
  sizeDecimals: number;
  isPerps?: boolean;
}

export interface ICalcScaleTradeOrdersResult {
  orders: {
    price: string;
    size: string;
  }[];
  startSize: BigNumber;
  endSize: BigNumber;
  orderValue: BigNumber;
  marginRequired: BigNumber;
}

export const calcPerpsScaleTradeOrders = (
  params: ICalcScaleTradeOrdersParams,
): ICalcScaleTradeOrdersResult => {
  const {
    totalOrders,
    sizeSkew,
    startInUSD,
    endInUSD,
    payAmountInUSD,
    sizeDecimals,
    leverage,
    isPerps = true,
  } = params;

  // 检查初始状态，如果参数无效则返回空数据
  if (
    !totalOrders ||
    !sizeSkew ||
    !startInUSD ||
    !endInUSD ||
    !payAmountInUSD ||
    !leverage ||
    totalOrders.isNaN() ||
    sizeSkew.isNaN() ||
    startInUSD.isNaN() ||
    endInUSD.isNaN() ||
    payAmountInUSD.isNaN() ||
    leverage.isNaN() ||
    totalOrders.isLessThan(2) ||
    sizeSkew.isLessThan(1) ||
    sizeSkew.isGreaterThan(100) ||
    payAmountInUSD.isLessThanOrEqualTo(0) ||
    startInUSD.isEqualTo(endInUSD) ||
    leverage.isLessThanOrEqualTo(0)
  ) {
    // 返回空数据而不是抛出错误
    return {
      orders: [],
      startSize: new BigNumber(NaN),
      endSize: new BigNumber(NaN),
      orderValue: new BigNumber(NaN),
      marginRequired: new BigNumber(NaN),
    };
  }

  // payAmountInUSD 是所有订单的总价值
  // 我们需要通过迭代计算来找到正确的总 size，使得所有订单的总价值等于 payAmountInUSD

  // 首先计算价格点
  const priceStep = endInUSD.minus(startInUSD).dividedBy(totalOrders.minus(1));
  const prices: BigNumber[] = [];
  for (let i = 0; i < totalOrders.toNumber(); i++) {
    const price = startInUSD.plus(priceStep.multipliedBy(i));
    prices.push(price);
  }

  // 计算权重
  const weights: BigNumber[] = [];
  for (let i = 0; i < totalOrders.toNumber(); i++) {
    const t = new BigNumber(i).dividedBy(totalOrders.minus(1)); // 归一化的价格索引 [0, 1]
    const weight = new BigNumber(1).plus(sizeSkew.minus(1).multipliedBy(t)); // 权重公式: 1 + (SizeSkew - 1) * t
    weights.push(weight);
  }

  // 计算总权重
  const totalWeight = weights.reduce(
    (sum, weight) => sum.plus(weight),
    new BigNumber(0),
  );

  // 计算加权平均价格
  const weightedAvgPrice = prices
    .reduce((sum, price, i) => {
      return sum.plus(price.multipliedBy(weights[i]));
    }, new BigNumber(0))
    .dividedBy(totalWeight);

  // 计算总的 size，使得总订单价值等于 payAmountInUSD
  const totalSize = payAmountInUSD.dividedBy(weightedAvgPrice);

  // 步骤4：分配订单大小
  const orderSizes = weights.map((weight) =>
    totalSize.multipliedBy(weight).dividedBy(totalWeight),
  );

  // 步骤5：根据 sizeDecimals 进行舍入
  const roundedSizes = orderSizes.map((orderSize) =>
    orderSize.decimalPlaces(sizeDecimals, BigNumber.ROUND_DOWN),
  );

  // 步骤6：调整总量以匹配原始大小
  const currentTotal = roundedSizes.reduce(
    (sum, size) => sum.plus(size),
    new BigNumber(0),
  );
  if (!currentTotal.isEqualTo(totalSize)) {
    const diff = totalSize.minus(currentTotal);
    // 将差值添加到最后一个订单（简单调整）
    const lastIndex = roundedSizes.length - 1;
    roundedSizes[lastIndex] = roundedSizes[lastIndex]
      .plus(diff)
      .decimalPlaces(sizeDecimals, BigNumber.ROUND_DOWN);
  }

  // 生成格式化的订单列表
  const orders = prices.map((price, i) => ({
    price: formatPerpsPrice(price, sizeDecimals, isPerps),
    size: formatPerpsSize(roundedSizes[i], sizeDecimals),
  }));

  // 计算订单总价值（以 USD 计）
  const orderValue = orders.reduce((total, order) => {
    const orderPriceInUSD = new BigNumber(order.price);
    const orderSizeInNative = new BigNumber(order.size);
    return total.plus(orderPriceInUSD.multipliedBy(orderSizeInNative));
  }, new BigNumber(0));

  // 计算所需保证金
  // 对于 perps：保证金 = 总投资金额 / 杠杆 = payAmountInUSD / leverage
  // 对于 spot：保证金 = 总投资金额 = payAmountInUSD
  const marginRequired = isPerps
    ? payAmountInUSD.dividedBy(leverage)
    : payAmountInUSD;

  // 计算开始和结束订单的大小
  const startSize = roundedSizes[0];
  const endSize = roundedSizes[roundedSizes.length - 1];

  return {
    orders,
    startSize,
    endSize,
    orderValue,
    marginRequired,
  };
};
