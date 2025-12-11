import { AggConfig } from '../hooks/useHyperliquidOrderbook';

const defaultConfig: Record<string, AggConfig> = {
  'null-1': { nSigFigs: null, mantissa: 1 },
  '5-1': { nSigFigs: 5, mantissa: 1 },
  '5-2': { nSigFigs: 5, mantissa: 2 },
  '5-5': { nSigFigs: 5, mantissa: 5 },
  '4-1': { nSigFigs: 4, mantissa: 1 },
  '3-1': { nSigFigs: 3, mantissa: 1 },
  '2-1': { nSigFigs: 2, mantissa: 1 },
};

export const getAggregatedSizeOptions = (markPrice: string) => {
  const num = Number(markPrice);
  if (!isFinite(num) || num === 0) return null;

  if (num < 0.00001) {
    return [
      { size: '0.000001', key: 'null-1', value: defaultConfig['null-1'] },
    ];
  }

  if (num < 0.0001) {
    return [{ size: '0.000001', key: '2-1', value: defaultConfig['2-1'] }];
  }

  if (num < 0.001) {
    return [
      { size: '0.000001', key: '3-1', value: defaultConfig['3-1'] },
      { size: '0.00001', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 0.01) {
    return [
      { size: '0.000001', key: '4-1', value: defaultConfig['4-1'] },
      { size: '0.00001', key: '3-1', value: defaultConfig['3-1'] },
      { size: '0.0001', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 0.1) {
    return [
      { size: '0.000001', key: '5-1', value: defaultConfig['5-1'] },
      { size: '0.000002', key: '5-2', value: defaultConfig['5-2'] },
      { size: '0.000005', key: '5-5', value: defaultConfig['5-5'] },
      { size: '0.00001', key: '4-1', value: defaultConfig['4-1'] },
      { size: '0.0001', key: '3-1', value: defaultConfig['3-1'] },
      { size: '0.001', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 1) {
    return [
      { size: '0.00001', key: '5-1', value: defaultConfig['5-1'] },
      { size: '0.00002', key: '5-2', value: defaultConfig['5-2'] },
      { size: '0.00005', key: '5-5', value: defaultConfig['5-5'] },
      { size: '0.0001', key: '4-1', value: defaultConfig['4-1'] },
      { size: '0.001', key: '3-1', value: defaultConfig['3-1'] },
      { size: '0.01', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 10) {
    return [
      { size: '0.0001', key: '5-1', value: defaultConfig['5-1'] },
      { size: '0.0002', key: '5-2', value: defaultConfig['5-2'] },
      { size: '0.0005', key: '5-5', value: defaultConfig['5-5'] },
      { size: '0.001', key: '4-1', value: defaultConfig['4-1'] },
      { size: '0.01', key: '3-1', value: defaultConfig['3-1'] },
      { size: '0.1', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 100) {
    return [
      { size: '0.001', key: '5-1', value: defaultConfig['5-1'] },
      { size: '0.002', key: '5-2', value: defaultConfig['5-2'] },
      { size: '0.005', key: '5-5', value: defaultConfig['5-5'] },
      { size: '0.01', key: '4-1', value: defaultConfig['4-1'] },
      { size: '0.1', key: '3-1', value: defaultConfig['3-1'] },
      { size: '1', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 1000) {
    return [
      { size: '0.01', key: '5-1', value: defaultConfig['5-1'] },
      { size: '0.02', key: '5-2', value: defaultConfig['5-2'] },
      { size: '0.05', key: '5-5', value: defaultConfig['5-5'] },
      { size: '0.1', key: '4-1', value: defaultConfig['4-1'] },
      { size: '1', key: '3-1', value: defaultConfig['3-1'] },
      { size: '10', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 10000) {
    return [
      { size: '0.1', key: '5-1', value: defaultConfig['5-1'] },
      { size: '0.2', key: '5-2', value: defaultConfig['5-2'] },
      { size: '0.5', key: '5-5', value: defaultConfig['5-5'] },
      { size: '1', key: '4-1', value: defaultConfig['4-1'] },
      { size: '10', key: '3-1', value: defaultConfig['3-1'] },
      { size: '100', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  if (num < 100000) {
    return [
      { size: '1', key: '5-1', value: defaultConfig['5-1'] },
      { size: '2', key: '5-2', value: defaultConfig['5-2'] },
      { size: '5', key: '5-5', value: defaultConfig['5-5'] },
      { size: '10', key: '4-1', value: defaultConfig['4-1'] },
      { size: '100', key: '3-1', value: defaultConfig['3-1'] },
      { size: '1000', key: '2-1', value: defaultConfig['2-1'] },
    ];
  }

  // For prices >= 100000
  return [
    { size: '1', key: 'null-1', value: defaultConfig['null-1'] },
    { size: '10', key: '5-1', value: defaultConfig['5-1'] },
    { size: '20', key: '5-2', value: defaultConfig['5-2'] },
    { size: '50', key: '5-5', value: defaultConfig['5-5'] },
    { size: '100', key: '4-1', value: defaultConfig['4-1'] },
    { size: '1000', key: '3-1', value: defaultConfig['3-1'] },
    { size: '10000', key: '2-1', value: defaultConfig['2-1'] },
  ];
};
