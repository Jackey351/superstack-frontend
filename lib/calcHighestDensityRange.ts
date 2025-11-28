/**
 * Calculates the price ranges with the highest density of long and short.
 *
 * @param {Object} data - Price-volume map in the format: { priceKey: [price, { traderId: volume }] }
 * @param {number} currentPrice - The current price used to determine the bucket size and range filter.
 * @param {*} _token - The token to calculate the highest density range for.
 * @returns {{
 *   highestLongRange: string,
 *   highestShortRange: string,
 *   longVolume: number,
 *   shortVolume: number
 * }}
 */
export const calcHighestDensityRange = (
  data: [number, number][],
  currentPrice: number,
  _token: string,
) => {
  if (!data || currentPrice === 0) {
    return {
      highestLongRange: '-',
      highestShortRange: '-',
      longVolume: 0,
      shortVolume: 0,
    };
  }

  // Determine bucket size dynamically based on the current price
  const getBucketSize = (price: number) => {
    if (price < 0.01) return 0.001;
    if (price < 0.1) return 0.005;
    if (price < 0.5) return 0.01;
    if (price < 1) return 0.025;
    if (price < 5) return 0.1;
    if (price < 10) return 0.2;
    if (price < 25) return 0.5;
    if (price < 50) return 1;
    if (price < 75) return 1.5;
    if (price < 100) return 2;
    if (price < 200) return 4;
    if (price < 350) return 5;
    if (price < 500) return 10;
    if (price < 750) return 15;
    if (price < 1000) return 20;
    if (price < 2500) return 40;
    if (price < 5000) return 50;
    if (price < 7500) return 75;
    if (price < 10000) return 100;
    if (price < 25000) return 150;
    if (price < 50000) return 200;
    if (price < 75000) return 300;
    return 500;
  };

  const bucketSize = getBucketSize(currentPrice);
  const volumeMap: Record<string, { long: number; short: number }> = {};

  // Group volume data into price buckets
  data.forEach(([price, traderVolumes]) => {
    // Only include prices within 0.2x to 1.8x of the current price
    if (price <= 0.2 * currentPrice || price >= 1.8 * currentPrice) return;

    const bucketStart = Math.floor(price / bucketSize) * bucketSize;
    const bucketEnd = bucketStart + bucketSize;

    // Set decimal precision for bucket labels
    const decimalPlaces =
      bucketSize < 0.1 ? 3 : bucketSize < 1 ? 2 : bucketSize < 10 ? 1 : 0;

    const rangeLabel = `${bucketStart.toFixed(decimalPlaces)}-${bucketEnd.toFixed(decimalPlaces)}`;

    // Initialize bucket if not already present
    if (!volumeMap[rangeLabel]) {
      volumeMap[rangeLabel] = { long: 0, short: 0 };
    }

    // Aggregate long and short volumes
    const volume = traderVolumes;

    if (volume > 0) {
      volumeMap[rangeLabel].long += volume;
    } else {
      volumeMap[rangeLabel].short += Math.abs(volume);
    }
  });

  // Find the bucket with the highest long and short volumes
  let highestLongRange = '-';
  let highestShortRange = '-';
  let maxLongVolume = 0;
  let maxShortVolume = 0;

  for (const [range, { long, short }] of Object.entries(volumeMap)) {
    if (long > maxLongVolume) {
      maxLongVolume = long;
      highestLongRange = range;
    }
    if (short > maxShortVolume) {
      maxShortVolume = short;
      highestShortRange = range;
    }
  }

  return {
    highestLongRange,
    highestShortRange,
    longVolume: maxLongVolume,
    shortVolume: maxShortVolume,
  };
};
