import BigNumber from 'bignumber.js';
import {
  formatPerpsPrice,
  formatPerpsPriceFixed,
} from '../perpsPriceFormatter';
import { describe, expect, it } from 'vitest';

describe('formatPerpsPrice', () => {
  describe('integer prices', () => {
    it('should return integer price as string without decimal places', () => {
      const price = new BigNumber('100');
      const result = formatPerpsPrice(price, 2, true);
      expect(result).toBe('100');
    });

    it('should handle zero price', () => {
      const price = new BigNumber('0');
      const result = formatPerpsPrice(price, 2, true);
      expect(result).toBe('0');
    });

    it('should handle large integer prices', () => {
      const price = new BigNumber('999999');
      const result = formatPerpsPrice(price, 2, true);
      expect(result).toBe('999999');
    });
  });

  describe('decimal prices for perps (isPerps: true)', () => {
    it('should format price with correct decimal places for szDecimals=0', () => {
      const price = new BigNumber('123.456789');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=1', () => {
      const price = new BigNumber('123.456789');
      const result = formatPerpsPrice(price, 1, true);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=2', () => {
      const price = new BigNumber('123.456789');
      const result = formatPerpsPrice(price, 2, true);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=3', () => {
      const price = new BigNumber('123.456789');
      const result = formatPerpsPrice(price, 3, true);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=6', () => {
      const price = new BigNumber('123.456789');
      const result = formatPerpsPrice(price, 6, true);
      expect(result).toBe('123');
    });
  });

  describe('decimal prices for spot (isPerps: false)', () => {
    it('should format price with correct decimal places for szDecimals=0', () => {
      const price = new BigNumber('123.456789123');
      const result = formatPerpsPrice(price, 0, false);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=1', () => {
      const price = new BigNumber('123.456789123');
      const result = formatPerpsPrice(price, 1, false);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=2', () => {
      const price = new BigNumber('123.456789123');
      const result = formatPerpsPrice(price, 2, false);
      expect(result).toBe('123.45');
    });

    it('should format price with correct decimal places for szDecimals=8', () => {
      const price = new BigNumber('123.456789123');
      const result = formatPerpsPrice(price, 8, false);
      expect(result).toBe('123');
    });
  });

  describe('significant figures limitation', () => {
    it('should limit to 5 significant figures', () => {
      const price = new BigNumber('123456.789');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('123450');
    });

    it('should limit to 5 significant figures for small numbers', () => {
      const price = new BigNumber('0.123456789');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('0.12345');
    });

    it('should handle very small numbers with significant figures', () => {
      const price = new BigNumber('0.00123456789');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('0.001234');
    });
  });

  describe('edge cases', () => {
    it('should handle very small decimal values', () => {
      const price = new BigNumber('0.000001');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('0.000001');
    });

    it('should handle price with trailing zeros', () => {
      const price = new BigNumber('123.100000');
      const result = formatPerpsPrice(price, 2, true);
      expect(result).toBe('123.1');
    });

    it('should handle maximum decimal places correctly', () => {
      const price = new BigNumber('1.123456789012345');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('1.1234');
    });

    it('should round down correctly', () => {
      const price = new BigNumber('1.999999');
      const result = formatPerpsPrice(price, 0, true);
      expect(result).toBe('1.9999');
    });
  });

  describe('comparison between perps and spot', () => {
    it('should handle same price differently for perps vs spot', () => {
      const price = new BigNumber('123.456789123456');
      const perpsResult = formatPerpsPrice(price, 2, true);
      const spotResult = formatPerpsPrice(price, 2, false);

      expect(perpsResult).toBe('123.45');
      expect(spotResult).toBe('123.45');
    });

    it('should show difference with higher szDecimals', () => {
      const price = new BigNumber('123.456789123456');
      const perpsResult = formatPerpsPrice(price, 6, true);
      const spotResult = formatPerpsPrice(price, 6, false);

      expect(perpsResult).toBe('123');
      expect(spotResult).toBe('123.45');
    });
  });
});

describe('formatPerpsPriceFixed', () => {
  describe('undefined handling', () => {
    it('should return original price when price is undefined', () => {
      const result = formatPerpsPriceFixed(undefined, 2);
      expect(result).toBe(undefined);
    });

    it('should return original price when szDecimals is undefined', () => {
      const result = formatPerpsPriceFixed(100, undefined);
      expect(result).toBe(100);
    });

    it('should return original price when both are undefined', () => {
      const result = formatPerpsPriceFixed(undefined, undefined);
      expect(result).toBe(undefined);
    });
  });

  describe('fixed decimal places formatting', () => {
    it('should format with fixed decimal places for szDecimals=0 (perps)', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(123.4, 0);
      expect(result).toBe('123.40');
    });

    it('should format with fixed decimal places for szDecimals=2 (perps)', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(123.4, 2);
      expect(result).toBe('123.40');
    });

    it('should format with fixed decimal places for szDecimals=0 (crypto)', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(123.4, 0);
      expect(result).toBe('123.40');
    });

    it('should format with fixed decimal places for szDecimals=2 (crypto)', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(123.4, 2);
      expect(result).toBe('123.40');
    });
  });

  describe('thousand separator', () => {
    it('should add thousand separators for large numbers', () => {
      // For numbers >= 100000, uses no decimal places formatting
      const result = formatPerpsPriceFixed(123456.789, 0);
      expect(result).toBe('123,457');
    });

    it('should add thousand separators for very large numbers', () => {
      // For numbers >= 100000, uses no decimal places formatting
      const result = formatPerpsPriceFixed(1234567.89, 2);
      expect(result).toBe('1,234,568');
    });
  });

  describe('input type handling', () => {
    it('should handle number input', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(123.45, 2);
      expect(result).toBe('123.45');
    });

    it('should handle string input', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed('123.45', 2);
      expect(result).toBe('123.45');
    });

    it('should handle zero', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(0, 2);
      expect(result).toBe('0.0000');
    });

    it('should handle string zero', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed('0', 2);
      expect(result).toBe('0.0000');
    });
  });

  describe('default isPerps parameter', () => {
    it('should use isPerps=true by default', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(123.45, 0);
      expect(result).toBe('123.45');
    });
  });

  describe('edge cases', () => {
    it('should handle maximum szDecimals for perps', () => {
      // When maxDecimals = 0, truncates to integer with decimal point
      const result = formatPerpsPriceFixed(123.45, 6);
      expect(result).toBe('123.');
    });

    it('should handle maximum szDecimals for spot', () => {
      // When maxDecimals = 0, truncates to integer with decimal point
      const result = formatPerpsPriceFixed(123.45, 8);
      expect(result).toBe('123.');
    });

    it('should handle small decimal values', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(0.123456, 0);
      expect(result).toBe('0.12346');
    });

    it('should handle very small values', () => {
      // Uses Intl.NumberFormat with 5 significant digits
      const result = formatPerpsPriceFixed(0.000001, 0);
      expect(result).toBe('0.000001');
    });

    it('should handle szDecimals greater than max decimals', () => {
      // When maxDecimals = 0, truncates to integer with decimal point
      const result = formatPerpsPriceFixed(123.45, 10);
      expect(result).toBe('123.');
    });
  });

  describe('comparison with formatPerpsPrice', () => {
    it('should show difference in formatting style', () => {
      const price = 123456.789;
      const fixedResult = formatPerpsPriceFixed(price, 0);
      const normalResult = formatPerpsPrice(new BigNumber(price), 0, true);

      expect(fixedResult).toBe('123,457'); // with separator, no decimals for large numbers
      expect(normalResult).toBe('123450'); // limited by significant figures
    });
  });
});
