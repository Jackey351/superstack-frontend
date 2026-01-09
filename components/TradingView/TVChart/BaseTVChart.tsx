import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import {
  ChartingLibraryWidgetOptions,
  ResolutionString,
} from '@/public/charting_library/charting_library';
import { FC, memo, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { baseWidgetOptions } from './utils/widgetOptions';
import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { useTradingViewChartContext } from './context';
import { priceFormatterFactory } from './utils/priceFormatterFactory';
import { createVolume } from './setups/createVolume';
import { useSubscribeToIntervalChange } from './setups/subscribeToIntervalChange';
import { createChartButtons } from './setups/createChartButtons';
import { useRefreshMarks } from './setups/refreshMarks';
import { useSubscribeToInputTypeChange } from './setups/subscribeToInputTypeChange';
import { useSubscribeToLineChange } from './setups/subscribeToLineChange';
import TradingviewSkeleton from '@/components/Skeleton/TradingviewSkeleton';
import { defaultTradingViewChartContext } from './types';
import { useActiveWallet } from '@/context/wallet';

const BaseTVChart: FC<{
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed | undefined;
  settingsResolved?: boolean;
}> = ({ datafeed, settingsResolved }) => {
  const { wallet } = useActiveWallet();
  const searchParams = useSearchParams();
  const {
    widget,
    settingsRef,
    setWidget,
    tvContainerRef,
    tvRef,
    setIsLoading,
    isLoading,
  } = useTradingViewChartContext();
  const widgetRef = useRef(widget);
  const walletRef = useRef(wallet);

  useEffect(() => {
    setWidget(null);
    if (
      typeof window === 'undefined' ||
      !tvRef.current ||
      !datafeed ||
      !window?.TradingView?.widget ||
      !settingsRef.current ||
      (datafeed instanceof HyperCoreDatefeed && !settingsResolved)
    ) {
      return;
    }
    const widgetOptions: ChartingLibraryWidgetOptions = {
      ...baseWidgetOptions,
      debug: !!searchParams.get('logBars'),
      datafeed,
      interval:
        datafeed instanceof SpotDatefeed
          ? ((settingsRef.current?.defaultInterval || '5') as ResolutionString)
          : ((settingsRef.current?.hlDefaultInterval ||
              '5') as ResolutionString),
      symbol: datafeed.config.tokenId,
      container: tvRef.current,
      custom_formatters: {
        priceFormatterFactory: (symbolInfo) => {
          return priceFormatterFactory({
            widget,
            symbolInfo,
            datafeed,
            settings:
              settingsRef.current ?? defaultTradingViewChartContext.settings,
          });
        },
      },
    };
    const widget = new window.TradingView.widget(widgetOptions);
    setWidget(widget);

    if (datafeed instanceof SpotDatefeed) {
      createChartButtons(widget, settingsRef.current);
    }

    // const handleAutoScale = () => {
    //   const chart = widget.chart();
    //   const key = datafeed.getBarCacheKey(
    //     datafeed.config as PerpsDatefeedConfig & SpotDatefeedConfig,
    //     chart.resolution(),
    //   );
    //   const bars = datafeed.barCache.get(key);
    //   if (!bars) return;
    //   const range = chart.getVisibleRange();
    //   const filteredBars = bars?.filter(
    //     (bar) => bar.time >= range.from * 1000 && bar.time <= range.to * 1000,
    //   );
    //   const maxHigh = Math.max(...filteredBars.map((bar) => Number(bar.high)));
    //   const minLow = Math.min(...filteredBars.map((bar) => Number(bar.low)));
    //   const priceScale = chart.getPanes()[0].getMainSourcePriceScale();
    //   priceScale?.setAutoScale(false);
    //   const priceScale2 = chart.getPanes()[0].getRightPriceScales()[0];
    //   priceScale2.setVisiblePriceRange({
    //     from: minLow,
    //     to: maxHigh,
    //   });
    // };

    widget.onChartReady(async () => {
      await createVolume(widget);
      const chart = widget.chart();
      chart.getTimeScale().setBarSpacing(10);
      const movingAverages = [
        { length: 7, color: '#FF9705', transparency: 30 },
        { length: 25, color: '#FF1FFF', transparency: 30 },
        { length: 99, color: '#00FFFF', transparency: 30 },
      ];
      movingAverages.forEach(({ length, color, transparency }) => {
        chart.createStudy(
          'Moving Average',
          false,
          false,
          { length },
          {
            'plot.color': color,
            'plot.transparency': transparency,
            showLabelsOnPriceScale: false,
          },
        );
      });

      // handleAutoScale();
      // chart.onVisibleRangeChanged().subscribe(null, () => {
      //   handleAutoScale();
      // });

      chart.dataReady(() => {
        setIsLoading(false);
        const interval = setInterval(() => {
          const iframe = tvRef.current?.children[0] as
            | HTMLIFrameElement
            | undefined;
          const doc =
            iframe?.contentDocument ||
            (iframe?.contentWindow &&
              (iframe.contentWindow as Window).document);
          const tooltips = doc?.querySelectorAll(
            '.chart-gui-wrapper [class^="tooltip-"]',
          );
          if (tooltips && tooltips?.length > 0) {
            tooltips.forEach((el) => {
              const element = el as HTMLElement;
              element.style.background = 'rgba(255,255,255,0.05)';
              element.style.backdropFilter = 'blur(10px)';
            });
            clearInterval(interval);
          }
        }, 1000);
      });
    });
  }, [
    tvRef,
    datafeed,
    searchParams,
    setIsLoading,
    setWidget,
    settingsRef,
    settingsResolved,
  ]);
  useEffect(() => {
    if (datafeed) {
      datafeed.walletAddress = wallet?.ethereumAddress;
      try {
        widget?.activeChart()?.refreshMarks();
      } catch (error) {
        console.error(error);
      }
    }
  }, [wallet?.ethereumAddress, datafeed, widget]);
  useEffect(() => {
    widgetRef.current = widget;
    walletRef.current = wallet;
  }, [widget, wallet]);
  useEffect(() => {
    const refreshMarks = () => {
      if (!widgetRef.current || !walletRef.current?.ethereumAddress) return;
      try {
        widgetRef.current?.activeChart()?.refreshMarks();
      } catch (error) {
        console.error(error);
      }
    };
    window.addEventListener('trade-success', refreshMarks);
    return () => {
      window.removeEventListener('trade-success', refreshMarks);
    };
  }, []);

  useRefreshMarks(datafeed);
  useSubscribeToInputTypeChange();
  useSubscribeToIntervalChange(datafeed);
  useSubscribeToLineChange();

  return (
    <div
      ref={tvContainerRef}
      className="relative h-full min-h-full w-full flex-1 md:min-h-[unset] md:flex-auto"
    >
      {isLoading && <TradingviewSkeleton className="absolute" />}
      <div
        ref={tvRef}
        className={`absolute inset-0 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
      />
    </div>
  );
};

export default memo(BaseTVChart);
