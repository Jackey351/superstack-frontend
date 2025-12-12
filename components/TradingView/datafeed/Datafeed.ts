import {
  DatafeedConfiguration,
  DatafeedErrorCallback,
  HistoryCallback,
  IBasicDataFeed,
  LibrarySymbolInfo,
  PeriodParams,
  ResolutionString,
  ResolveCallback,
  SearchSymbolsCallback,
  Bar,
  SubscribeBarsCallback,
  GetMarksCallback,
  Mark,
} from '@/public/charting_library/charting_library';
import dayjs from 'dayjs';
import { SpotDatefeed, SpotDatefeedConfig } from './SpotDatefeed';
import { HyperCoreDatefeedConfig } from './HyperCoreDatefeed';
import { PerpsDatefeedConfig } from './PerpsDatafeed';

export abstract class Datafeed<T, C> implements IBasicDataFeed {
  config: T;
  configurationData: DatafeedConfiguration = {
    supported_resolutions: [] as ResolutionString[],
    symbols_types: [{ name: 'crypto', value: 'crypto' }],
    supports_marks: false,
  };
  toAPIInterval: (resolution: ResolutionString) => string;
  fetchCandleData: (params: {
    config: T;
    interval: string;
    start_time: number;
    end_time: number;
  }) => Promise<{ data: C[]; hasMore: boolean }>;
  subscribeBar: (params: {
    config: T;
    interval: string;
    resolution: ResolutionString;
    onTick: SubscribeBarsCallback;
    listenerGuid: string;
  }) => Promise<() => void>;
  candleToBar: (
    candle: C,
    prevCandle?: C,
    prevBar?: Bar,
    nextCandle?: C,
    useNativeData?: boolean,
  ) => Bar;
  getBarCacheKey: (config: T, resolution: ResolutionString) => string;
  barCache: Map<string, Bar[]> = new Map();
  subscribeFunctions: Map<string, () => void> = new Map();

  constructor({
    config,
    supportedResolutions,
    supportsMarks,
    toAPIInterval,
    fetchCandleData,
    subscribeBar,
    candleToBar,
    getBarCacheKey,
  }: {
    config: T;
    supportedResolutions: string[];
    supportsMarks: boolean;
    toAPIInterval: (resolution: ResolutionString) => string;
    fetchCandleData: (params: {
      config: T;
      interval: string;
      start_time: number;
      end_time: number;
    }) => Promise<{ data: C[]; hasMore: boolean }>;
    subscribeBar: (params: {
      config: T;
      interval: string;
      resolution: ResolutionString;
      onTick: SubscribeBarsCallback;
      listenerGuid: string;
    }) => Promise<() => void>;
    candleToBar: (candle: C) => Bar;
    getBarCacheKey: (config: T, resolution: ResolutionString) => string;
  }) {
    this.config = config;
    this.configurationData.supported_resolutions =
      supportedResolutions as ResolutionString[];
    this.configurationData.supports_marks = supportsMarks;
    this.toAPIInterval = toAPIInterval;
    this.fetchCandleData = fetchCandleData;
    this.subscribeBar = subscribeBar;
    this.candleToBar = candleToBar;
    this.getBarCacheKey = getBarCacheKey;
  }

  onReady(callback: (data: DatafeedConfiguration) => void) {
    // All callbacks should be called asynchronously
    // https://www.tradingview.com/charting-library-docs/latest/connecting_data/Datafeed-API#asynchronous-callbacks
    setTimeout(() => callback(this.configurationData));
  }

  searchSymbols(
    _userInput: string,
    _exchange: string,
    _symbolType: string,
    onResultReadyCallback: SearchSymbolsCallback,
  ) {
    onResultReadyCallback([]);
  }

  abstract resolveSymbol(
    _symbolName: string,
    onSymbolResolvedCallback: ResolveCallback,
  ): void;

  async getBars(
    _symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    periodParams: PeriodParams,
    onResult: HistoryCallback,
    onError: DatafeedErrorCallback,
  ) {
    const searchParams = new URLSearchParams(window.location.search);
    const logBars = !!searchParams.get('logBars');

    if (logBars) {
      console.log(
        '[getBars]\n',
        `resolution: ${resolution}\n`,
        `interval: ${this.toAPIInterval(resolution)}\n`,
        `from: ${periodParams.from} ${dayjs.unix(periodParams.from).format('YYYY-MM-DD HH:mm:ss')}\n`,
        `to: ${periodParams.to} ${dayjs.unix(periodParams.to).format('YYYY-MM-DD HH:mm:ss')}\n`,
      );
    }
    try {
      const candles = await this.fetchCandleData({
        config: this.config,
        interval: this.toAPIInterval(resolution),
        start_time: periodParams.from,
        end_time: periodParams.to,
      });
      if (candles.data.length === 0) {
        onResult([], { noData: true });
        return;
      }
      const bars: Bar[] = [];
      const cacheKey = this.getBarCacheKey(this.config, resolution);
      const oldCache = this.barCache.get(cacheKey);

      candles.data.forEach((candle, index) => {
        bars.push(
          this.candleToBar(
            candle,
            candles.data[index - 1],
            undefined,
            // !candles.data[index + 1] && oldCache?.[0]
            //   ? ({
            //       t: oldCache[0].time,
            //       o: oldCache[0].open / SpotDatefeed.priceMultiplier,
            //       h: oldCache[0].high / SpotDatefeed.priceMultiplier,
            //       l: oldCache[0].low / SpotDatefeed.priceMultiplier,
            //       c: oldCache[0].close / SpotDatefeed.priceMultiplier,
            //       v: oldCache[0].volume,
            //     } as C)
            //   :
            undefined,
            !resolution.endsWith('S'),
          ),
        );
      });

      if (oldCache) {
        const type = (
          this.config as
            | HyperCoreDatefeedConfig
            | SpotDatefeedConfig
            | PerpsDatefeedConfig
        ).type;

        const priceMultiplier =
          type === 'perp' ? 1 : SpotDatefeed.priceMultiplier;

        bars.push(
          this.candleToBar(
            (type !== 'spot'
              ? {
                  time: oldCache[0].time,
                  open: oldCache[0].open / priceMultiplier,
                  high: oldCache[0].high / priceMultiplier,
                  low: oldCache[0].low / priceMultiplier,
                  close: oldCache[0].close / priceMultiplier,
                  volume: oldCache[0].volume,
                }
              : {
                  t: oldCache[0].time,
                  o: oldCache[0].open / priceMultiplier,
                  h: oldCache[0].high / priceMultiplier,
                  l: oldCache[0].low / priceMultiplier,
                  c: oldCache[0].close / priceMultiplier,
                  v: oldCache[0].volume,
                }) as C,
            type !== 'spot'
              ? ({
                  time: bars.slice(-1)[0].time,
                  open: bars.slice(-1)[0].open / priceMultiplier,
                  high: bars.slice(-1)[0].high / priceMultiplier,
                  low: bars.slice(-1)[0].low / priceMultiplier,
                  close: bars.slice(-1)[0].close / priceMultiplier,
                  volume: bars.slice(-1)[0].volume,
                } as C)
              : ({
                  t: bars.slice(-1)[0].time,
                  o: bars.slice(-1)[0].open / priceMultiplier,
                  h: bars.slice(-1)[0].high / priceMultiplier,
                  l: bars.slice(-1)[0].low / priceMultiplier,
                  c: bars.slice(-1)[0].close / priceMultiplier,
                  v: bars.slice(-1)[0].volume,
                } as C),
            undefined,
            undefined,
            !resolution.endsWith('S'),
          ),
        );

        bars.push(...oldCache.slice(1));
        bars.sort((a, b) => a.time - b.time);
      }
      const uniqueBars = [
        ...new Map(bars.map((item) => [item.time, item])).values(),
      ].filter((bar) => bar.time);
      this.barCache.set(cacheKey, uniqueBars);
      onResult(uniqueBars, {
        noData: !candles.hasMore,
      });
    } catch (error) {
      console.error(error);
      onError(String(error));
    }
  }

  async subscribeBars(
    _symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    onTick: SubscribeBarsCallback,
    listenerGuid: string,
  ) {
    if (location.pathname.includes('/perps/SOL')) {
      return;
    }
    this.subscribeFunctions.set(listenerGuid, () => {});
    const unsubscribe = await this.subscribeBar({
      config: this.config,
      interval: this.toAPIInterval(resolution),
      resolution,
      onTick,
      listenerGuid,
    });

    this.subscribeFunctions.set(listenerGuid, unsubscribe);
  }

  unsubscribeBars(listenerGuid: string) {
    const unsubscribe = this.subscribeFunctions.get(listenerGuid);
    if (unsubscribe) {
      unsubscribe();
      this.subscribeFunctions.delete(listenerGuid);
    }
  }

  getMarks?(
    symbolInfo: LibrarySymbolInfo,
    from: number,
    to: number,
    onDataCallback: GetMarksCallback<Mark>,
    resolution: ResolutionString,
  ): void;
}
