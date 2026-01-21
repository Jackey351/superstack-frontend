import BigNumber from 'bignumber.js';
import { isValidNumber } from './isValidNumber';

const PERPS_MAX_DECIMALS = 6;
const SPOT_MAX_DECIMALS = 8;
const PERPS_DEFAULT_MAX_SIGNIFICANT_FIGURES = 5;

// https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/tick-and-lot-size#perp-price-examples
export function getMaxPriceDecimals(
  szDecimals: number,
  isPerps: boolean,
): number {
  return Math.max(
    0,
    isPerps ? PERPS_MAX_DECIMALS - szDecimals : SPOT_MAX_DECIMALS - szDecimals,
  );
}

export function formatPerpsPrice(
  originalPrice: BigNumber,
  szDecimals: number,
  isPerps: boolean,
): string {
  if (originalPrice.isInteger()) {
    return originalPrice.toString();
  }

  const maxDecimals = getMaxPriceDecimals(szDecimals, isPerps);

  const priceWithLimitedSignificantFigures = new BigNumber(
    originalPrice.toPrecision(
      PERPS_DEFAULT_MAX_SIGNIFICANT_FIGURES,
      BigNumber.ROUND_DOWN,
    ),
  );

  return priceWithLimitedSignificantFigures
    .decimalPlaces(maxDecimals, BigNumber.ROUND_DOWN)
    .toString();
}

export function formatPerpsPriceFixed(
  originalPrice: number | string | undefined,
  szDecimals: number | undefined,
  {
    isPerps = true,
    useGrouping = true,
  }: {
    isPerps?: boolean;
    useGrouping?: boolean;
  } = {},
) {
  if (originalPrice === undefined || szDecimals === undefined) {
    return originalPrice;
  }

  if (Number(originalPrice) >= 100000) {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
      useGrouping,
    }).format(Number(originalPrice));
  } else {
    const maxDecimals = getMaxPriceDecimals(szDecimals, isPerps);
    const baseFormatted = new Intl.NumberFormat('en-US', {
      maximumSignificantDigits: 5,
      minimumSignificantDigits: 5,
      useGrouping,
    }).format(Number(originalPrice));

    const [intPart, fracPart = ''] = baseFormatted.split('.');

    if (fracPart.length >= maxDecimals) {
      return `${intPart}.${fracPart.slice(0, maxDecimals)}`;
    } else {
      return baseFormatted;
    }
  }
}

export function formatPerpsSize(
  originalSize: BigNumber,
  szDecimals: number,
): string {
  return originalSize
    .decimalPlaces(szDecimals, BigNumber.ROUND_DOWN)
    .toString();
}

export function formatPerpsSizeFixed(
  originalPrice: number | string | undefined,
  szDecimals: number | undefined,
  {
    useGrouping = true,
  }: {
    isPerps?: boolean;
    useGrouping?: boolean;
  } = {},
) {
  if (originalPrice === undefined || szDecimals === undefined) {
    return originalPrice;
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: szDecimals,
    minimumFractionDigits: szDecimals,
    useGrouping,
  }).format(Number(originalPrice));
}

export function checkPerpsPriceIsValid(
  value: string | undefined | null,
  szDecimals: number,
  isPerps: boolean,
): boolean {
  if (!isValidNumber(value)) {
    return true;
  }

  if (value.startsWith('.')) {
    if (value === '.') {
      return true;
    }
    const decimalPart = value.slice(1);
    if (decimalPart.length > PERPS_MAX_DECIMALS) {
      return false;
    }
  }

  const price = new BigNumber(value);

  if (price.isNaN()) {
    return true;
  }

  if (!price.isFinite()) {
    return false;
  }

  if (price.isNegative()) {
    return false;
  }

  if (price.isInteger()) {
    return true;
  }

  const maxDecimals = getMaxPriceDecimals(szDecimals, isPerps);

  // Check if decimal places exceed limit
  if (price.decimalPlaces()! > maxDecimals) {
    return false;
  }

  // Check if significant figures exceed limit
  const significantFigures = price.precision(true);
  if (significantFigures > PERPS_DEFAULT_MAX_SIGNIFICANT_FIGURES) {
    return false;
  }

  return true;
}

export function checkPerpsSizeIsValid(
  value: string | undefined | null,
  szDecimals: number,
): boolean {
  if (!isValidNumber(value)) {
    return true;
  }

  if (value.startsWith('.')) {
    if (value === '.') {
      return true;
    }
    const decimalPart = value.slice(1);
    if (decimalPart.length > szDecimals) {
      return false;
    }
  }

  const size = new BigNumber(value);

  if (size.isNaN()) {
    return true;
  }

  if (!size.isFinite()) {
    return false;
  }

  if (size.isNegative()) {
    return false;
  }

  if (size.isInteger()) {
    return true;
  }

  // Check if decimal places exceed limit
  if (size.decimalPlaces()! > szDecimals) {
    return false;
  }

  return true;
}

export function checkLighterPerpsPriceIsValid(
  value: string | undefined | null,
  priceDecimals: number,
): boolean {
  if (!isValidNumber(value)) {
    return true;
  }

  if (value.startsWith('.')) {
    if (value === '.') {
      return true;
    }
  }

  const price = new BigNumber(value);

  if (price.isNaN()) {
    return true;
  }

  if (!price.isFinite()) {
    return false;
  }

  if (price.isNegative()) {
    return false;
  }

  if (price.isInteger()) {
    return true;
  }

  // Check if decimal places exceed limit
  if (price.decimalPlaces()! > priceDecimals) {
    return false;
  }

  return true;
}

export function checkLighterPerpsSizeIsValid(
  value: string | undefined | null,
  sizeDecimals: number,
): boolean {
  if (!isValidNumber(value)) {
    return true;
  }

  if (value.startsWith('.')) {
    if (value === '.') {
      return true;
    }
  }

  const size = new BigNumber(value);

  if (size.isNaN()) {
    return true;
  }

  if (!size.isFinite()) {
    return false;
  }

  if (size.isNegative()) {
    return false;
  }

  if (size.isInteger()) {
    return true;
  }

  // Check if decimal places exceed limit
  if (size.decimalPlaces()! > sizeDecimals) {
    return false;
  }

  return true;
}
