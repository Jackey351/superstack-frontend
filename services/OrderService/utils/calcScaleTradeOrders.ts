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

  // Check initial state, return empty data if parameters are invalid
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
    // Return empty data instead of throwing an error
    return {
      orders: [],
      startSize: new BigNumber(NaN),
      endSize: new BigNumber(NaN),
      orderValue: new BigNumber(NaN),
      marginRequired: new BigNumber(NaN),
    };
  }

  // payAmountInUSD is the total value of all orders
  // We need to iterate to find the correct total size, so that the total value of all orders equals payAmountInUSD

  // First calculate price points
  const priceStep = endInUSD.minus(startInUSD).dividedBy(totalOrders.minus(1));
  const prices: BigNumber[] = [];
  for (let i = 0; i < totalOrders.toNumber(); i++) {
    const price = startInUSD.plus(priceStep.multipliedBy(i));
    prices.push(price);
  }

  // Calculate weights
  const weights: BigNumber[] = [];
  for (let i = 0; i < totalOrders.toNumber(); i++) {
    const t = new BigNumber(i).dividedBy(totalOrders.minus(1)); // Normalized price index [0, 1]
    const weight = new BigNumber(1).plus(sizeSkew.minus(1).multipliedBy(t)); // Weight formula: 1 + (SizeSkew - 1) * t
    weights.push(weight);
  }

  // Calculate total weight
  const totalWeight = weights.reduce(
    (sum, weight) => sum.plus(weight),
    new BigNumber(0),
  );

  // Calculate weighted average price
  const weightedAvgPrice = prices
    .reduce((sum, price, i) => {
      return sum.plus(price.multipliedBy(weights[i]));
    }, new BigNumber(0))
    .dividedBy(totalWeight);

  // Calculate total size so that total order value equals payAmountInUSD
  const totalSize = payAmountInUSD.dividedBy(weightedAvgPrice);

  // Step 4: Allocate order sizes
  const orderSizes = weights.map((weight) =>
    totalSize.multipliedBy(weight).dividedBy(totalWeight),
  );

  // Step 5: Round according to sizeDecimals
  const roundedSizes = orderSizes.map((orderSize) =>
    orderSize.decimalPlaces(sizeDecimals, BigNumber.ROUND_DOWN),
  );

  // Step 6: Adjust total to match original size
  const currentTotal = roundedSizes.reduce(
    (sum, size) => sum.plus(size),
    new BigNumber(0),
  );
  if (!currentTotal.isEqualTo(totalSize)) {
    const diff = totalSize.minus(currentTotal);
    // Add the difference to the last order (simple adjustment)
    const lastIndex = roundedSizes.length - 1;
    roundedSizes[lastIndex] = roundedSizes[lastIndex]
      .plus(diff)
      .decimalPlaces(sizeDecimals, BigNumber.ROUND_DOWN);
  }

  // Generate formatted order list
  const orders = prices.map((price, i) => ({
    price: formatPerpsPrice(price, sizeDecimals, isPerps),
    size: formatPerpsSize(roundedSizes[i], sizeDecimals),
  }));

  // Calculate total order value (in USD)
  const orderValue = orders.reduce((total, order) => {
    const orderPriceInUSD = new BigNumber(order.price);
    const orderSizeInNative = new BigNumber(order.size);
    return total.plus(orderPriceInUSD.multipliedBy(orderSizeInNative));
  }, new BigNumber(0));

  // Calculate required margin
  // For perps: margin = total investment / leverage = payAmountInUSD / leverage
  // For spot: margin = total investment = payAmountInUSD
  const marginRequired = isPerps
    ? payAmountInUSD.dividedBy(leverage)
    : payAmountInUSD;

  // Calculate start and end order sizes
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
