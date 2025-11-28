import { useEffect } from 'react';
import { useTradingViewChartContext } from '../context';
import { Datafeed } from '@/components/TradingView/datafeed/Datafeed';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useRefreshMarks(datafeed: Datafeed<any, any> | undefined) {
  const { widget } = useTradingViewChartContext();

  useEffect(() => {
    const listener = () => {
      setTimeout(() => {
        try {
          widget?.activeChart().refreshMarks();
        } catch {}
      }, 1000);
    };
    window.addEventListener('trade-success', listener);
    return () => {
      window.removeEventListener('trade-success', listener);
    };
  }, [widget]);
  useEffect(() => {
    if (!widget || !datafeed) return;
    setTimeout(() => {
      try {
        widget?.activeChart().refreshMarks();
      } catch {}
    }, 1000);
  }, [widget, datafeed]);
}
