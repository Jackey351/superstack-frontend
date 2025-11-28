import { describe, expect, it } from 'vitest';
import { getAggregatedSizeOptions } from '../getAggregatedSizeOptions';

describe('getAggregatedSizeOptions', () => {
  it('should return null for invalid mark price', () => {
    expect(getAggregatedSizeOptions('0')).toBeNull();
    expect(getAggregatedSizeOptions('invalid')).toBeNull();
  });

  it('should return correct options for 0.0001', () => {
    const result = getAggregatedSizeOptions('0.0001');
    expect(result).toEqual([
      { size: '0.000001', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '0.00001', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 0.001', () => {
    const result = getAggregatedSizeOptions('0.001');
    expect(result).toEqual([
      { size: '0.000001', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '0.00001', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '0.0001', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 0.01', () => {
    const result = getAggregatedSizeOptions('0.01');
    expect(result).toEqual([
      { size: '0.000001', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '0.000002', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '0.000005', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '0.00001', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '0.0001', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '0.001', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 0.1', () => {
    const result = getAggregatedSizeOptions('0.1');
    expect(result).toEqual([
      { size: '0.00001', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '0.00002', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '0.00005', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '0.0001', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '0.001', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '0.01', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 1', () => {
    const result = getAggregatedSizeOptions('1');
    expect(result).toEqual([
      { size: '0.0001', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '0.0002', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '0.0005', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '0.001', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '0.01', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '0.1', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 100', () => {
    const result = getAggregatedSizeOptions('100');
    expect(result).toEqual([
      { size: '0.01', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '0.02', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '0.05', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '0.1', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '1', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '10', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 1000', () => {
    const result = getAggregatedSizeOptions('1000');
    expect(result).toEqual([
      { size: '0.1', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '0.2', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '0.5', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '1', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '10', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '100', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 10000', () => {
    const result = getAggregatedSizeOptions('10000');
    expect(result).toEqual([
      { size: '1', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '2', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '5', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '10', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '100', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '1000', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });

  it('should return correct options for 100000', () => {
    const result = getAggregatedSizeOptions('100000');
    expect(result).toEqual([
      { size: '1', key: 'null-1', value: { nSigFigs: null, mantissa: 1 } },
      { size: '10', key: '5-1', value: { nSigFigs: 5, mantissa: 1 } },
      { size: '20', key: '5-2', value: { nSigFigs: 5, mantissa: 2 } },
      { size: '50', key: '5-5', value: { nSigFigs: 5, mantissa: 5 } },
      { size: '100', key: '4-1', value: { nSigFigs: 4, mantissa: 1 } },
      { size: '1000', key: '3-1', value: { nSigFigs: 3, mantissa: 1 } },
      { size: '10000', key: '2-1', value: { nSigFigs: 2, mantissa: 1 } },
    ]);
  });
});
