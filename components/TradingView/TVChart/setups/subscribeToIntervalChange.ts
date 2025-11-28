import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { useEffect } from 'react';
import { useTradingViewChartContext } from '../context';

export function useSubscribeToIntervalChange(
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed | undefined,
) {
  const { setSettings, widget } = useTradingViewChartContext();

  useEffect(() => {
    if (widget && datafeed) {
      widget.onChartReady(() => {
        try {
          widget
            .activeChart()
            .onIntervalChanged()
            .subscribe(null, (interval: string) => {
              setSettings(
                datafeed instanceof PerpsDatefeed ||
                  datafeed instanceof HyperCoreDatefeed ||
                  datafeed instanceof SpotDatefeed
                  ? { hlDefaultInterval: interval }
                  : { defaultInterval: interval },
              );
            });
        } catch {}
      });
    }
  }, [widget, setSettings, datafeed]);
}
