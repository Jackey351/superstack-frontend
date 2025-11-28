/* eslint-disable @typescript-eslint/no-explicit-any */
export const orderbookTick = [1, 10, 100, 1e3, 1e4, 1e5];

export const lighterPriceFormat = (
  e: number,
  price_decimals: any,
  useGrouping?: boolean,
) =>
  Number(e).toLocaleString('en-US', {
    minimumFractionDigits: price_decimals,
    maximumFractionDigits: price_decimals,
    useGrouping,
  });
