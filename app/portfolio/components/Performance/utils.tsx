import { TimeRange } from '../../types';

export const formatDate = (dateStr?: string | number) => {
  if (!dateStr || dateStr === 'N/A') {
    return 'N/A';
  }
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
};

export const getStartTimestamp = (timeframe: TimeRange) => {
  return {
    [TimeRange.H1]: Date.now() - 1000 * 60 * 60,
    [TimeRange.H4]: Date.now() - 1000 * 60 * 60 * 4,
    [TimeRange.D1]: Date.now() - 1000 * 60 * 60 * 24,
    [TimeRange.D7]: Date.now() - 1000 * 60 * 60 * 24 * 7,
    [TimeRange.M1]: Date.now() - 1000 * 60 * 60 * 24 * 30,
    [TimeRange.Y1]: Date.now() - 1000 * 60 * 60 * 24 * 365,
    [TimeRange.ALL]: Date.now() - 1000 * 60 * 60 * 24 * 365 * 10,
  }[timeframe];
};

export const getTimeRangeLabel = (timeframe: TimeRange) => {
  return {
    [TimeRange.H1]: '1h',
    [TimeRange.H4]: '4h',
    [TimeRange.D1]: '1d',
    [TimeRange.D7]: '7d',
    [TimeRange.M1]: '1mo',
    [TimeRange.Y1]: '1y',
    [TimeRange.ALL]: 'All',
  }[timeframe];
};

export const convertToTimeRange = (timeframe: TimeRange) => {
  return {
    [TimeRange.H1]: TimeRange.H1,
    [TimeRange.H4]: TimeRange.H4,
    [TimeRange.D1]: TimeRange.D1,
    [TimeRange.D7]: TimeRange.D7,
    [TimeRange.M1]: TimeRange.M1,
    [TimeRange.Y1]: TimeRange.Y1,
    [TimeRange.ALL]: TimeRange.ALL,
    '24h': TimeRange.D1,
  }[timeframe];
};
