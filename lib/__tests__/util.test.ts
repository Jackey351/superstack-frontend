import { describe, expect, it } from 'vitest';
import { formatNumber } from '../utils';

describe('formatNumber', () => {
  const testConfig = {
    output: 'currency' as const,
    mantissa: 2,
    average: true,
    maxM: true,
    abbreviations: {
      thousand: 'K',
      million: 'M',
      billion: 'B',
    },
  };

  describe('with currency, mantissa: 2, average: true, maxM: true config', () => {
    it('should format small numbers correctly', () => {
      expect(formatNumber(0, testConfig)?.toUpperCase()).toBe('$0.00');
      expect(formatNumber(1, testConfig)?.toUpperCase()).toBe('$1.00');
      expect(formatNumber(10, testConfig)?.toUpperCase()).toBe('$10.00');
      expect(formatNumber(100, testConfig)?.toUpperCase()).toBe('$100.00');
      expect(formatNumber(999, testConfig)?.toUpperCase()).toBe('$999.00');
      expect(formatNumber(999.99, testConfig)?.toUpperCase()).toBe('$999.99');
    });

    it('should format thousands correctly', () => {
      expect(formatNumber(1000, testConfig)?.toUpperCase()).toBe('$1.00K');
      expect(formatNumber(1500, testConfig)?.toUpperCase()).toBe('$1.50K');
      expect(formatNumber(10000, testConfig)?.toUpperCase()).toBe('$10.00K');
      expect(formatNumber(50000, testConfig)?.toUpperCase()).toBe('$50.00K');
      expect(formatNumber(100000, testConfig)?.toUpperCase()).toBe('$100.00K');
      expect(formatNumber(500000, testConfig)?.toUpperCase()).toBe('$500.00K');
    });

    it('should format millions correctly with maxM option', () => {
      expect(formatNumber(1000000, testConfig)?.toUpperCase()).toBe('$1.00M');
      expect(formatNumber(1500000, testConfig)?.toUpperCase()).toBe('$1.50M');
      expect(formatNumber(10000000, testConfig)?.toUpperCase()).toBe('$10.00M');
      expect(formatNumber(50000000, testConfig)?.toUpperCase()).toBe('$50.00M');
      expect(formatNumber(100000000, testConfig)?.toUpperCase()).toBe(
        '$100.00M',
      );
      expect(formatNumber(500000000, testConfig)?.toUpperCase()).toBe(
        '$500.00M',
      );
    });

    it('should format billions correctly (still in millions due to maxM)', () => {
      expect(formatNumber(1000000000, testConfig)?.toUpperCase()).toBe(
        '$1,000.00M',
      );
      expect(formatNumber(1500000000, testConfig)?.toUpperCase()).toBe(
        '$1,500.00M',
      );
      expect(formatNumber(10000000000, testConfig)?.toUpperCase()).toBe(
        '$10,000.00M',
      );
    });

    it('should format negative numbers correctly', () => {
      expect(formatNumber(-1000, testConfig)?.toUpperCase()).toBe('-$1.00K');
      expect(formatNumber(-1500000, testConfig)?.toUpperCase()).toBe('-$1.50M');
      expect(formatNumber(-999.99, testConfig)?.toUpperCase()).toBe('-$999.99');
    });

    it('should format decimal numbers correctly', () => {
      expect(formatNumber(1234.56, testConfig)?.toUpperCase()).toBe('$1.23K');
      expect(formatNumber(1234567.89, testConfig)?.toUpperCase()).toBe(
        '$1.23M',
      );
      expect(formatNumber(123.456, testConfig)?.toUpperCase()).toBe('$123.46');
    });

    it('should format string numbers correctly', () => {
      expect(formatNumber('1000', testConfig)?.toUpperCase()).toBe('$1.00K');
      expect(formatNumber('1500000', testConfig)?.toUpperCase()).toBe('$1.50M');
      expect(formatNumber('999.99', testConfig)?.toUpperCase()).toBe('$999.99');
    });
  });

  describe('basic functionality', () => {
    it('should format numbers without any options', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
    });
  });
});
