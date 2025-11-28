import { hyperliquidService, TradingViewBar } from '@/services/hyperliquid';
import { toHyperliquidInterval } from './intervals';
import type {
  Bar,
  GetMarksCallback,
  LibrarySymbolInfo,
  Mark,
  ResolutionString,
  ResolveCallback,
} from '@/public/charting_library';
import { Datafeed } from './Datafeed';
import { CandleSnapshotParameters } from '@nktkas/hyperliquid';
import { fetchCandleData } from '@/api/perps';
import { TickCandleAggregator } from './TickCandleAggregator';
import { fetchTradeIndicators } from '@/api/spotDetail';
import { formatNumber } from '@/components/DisplayNumber';
import { formatUnderlinedString } from '@/lib/utils';

export interface PerpsDatefeedConfig {
  walletAddress: string;
  symbol: string;
  displaySymbol?: string;
  address: string;
  marketName: string;
  sizeDecimals: number;
  type: 'spot' | 'perp';
  chain: 'solana' | 'hyperevm' | 'hypercore';
}

export class PerpsDatefeed extends Datafeed<
  PerpsDatefeedConfig,
  TradingViewBar
> {
  static priceMultiplier = 10000000;

  constructor(config: PerpsDatefeedConfig) {
    super({
      config,
      supportsMarks: true,
      supportedResolutions: [
        '1S',
        '5S',
        '15S',
        '30S',
        '1',
        '3',
        '5',
        '15',
        '30',
        '60',
        '120',
        '240',
        '480',
        '720',
        'D',
        '3D',
        'W',
        'M',
      ] as ResolutionString[],
      toAPIInterval: toHyperliquidInterval,
      fetchCandleData: async (params) => {
        if (
          params.interval === '1s' ||
          params.interval === '5s' ||
          params.interval === '15s' ||
          params.interval === '30s'
        ) {
          return fetchCandleData(
            params.config.address,
            params.interval as CandleSnapshotParameters['interval'],
            // params.start_time * 1000,
            0,
            params.end_time * 1000,
          )
            .then((res) => {
              const sortedList = res.toSorted((a, b) => a.time - b.time);
              return {
                data: sortedList.map((i, index) => ({
                  ...i,
                  open:
                    (sortedList[index - 1]?.close ?? i.open) *
                    PerpsDatefeed.priceMultiplier,
                  high: i.high * PerpsDatefeed.priceMultiplier,
                  low: i.low * PerpsDatefeed.priceMultiplier,
                  close: i.close * PerpsDatefeed.priceMultiplier,
                })),
                hasMore: false,
              };
            })
            .catch(() => {
              return {
                data: [],
                hasMore: false,
              };
            });
        }
        return hyperliquidService.tradingView
          .getBars(
            params.config.address,
            params.interval as CandleSnapshotParameters['interval'],
            params.start_time * 1000,
            params.end_time * 1000,
            true,
          )
          .then((res: TradingViewBar[]) => {
            const sortedList = res.toSorted((a, b) => a.time - b.time);
            return {
              data: sortedList.map((i) => ({
                ...i,
                open: i.open * PerpsDatefeed.priceMultiplier,
                high: i.high * PerpsDatefeed.priceMultiplier,
                low: i.low * PerpsDatefeed.priceMultiplier,
                close: i.close * PerpsDatefeed.priceMultiplier,
              })),
              hasMore: res.length > 0,
            };
          });
      },
      subscribeBar: async (params) => {
        if (!this.subscribeFunctions.has(params.listenerGuid)) {
          return () => {};
        }
        // if (
        //   params.interval === '1s' ||
        //   params.interval === '5s' ||
        //   params.interval === '15s' ||
        //   params.interval === '30s'
        // ) {
        const oldBars = this.barCache.get(
          this.getBarCacheKey(params.config, params.resolution),
        );
        const lastBar = oldBars?.[oldBars.length - 1];
        const agg = new TickCandleAggregator(
          (bar) => {
            // const oldBars = this.barCache.get(
            //   this.getBarCacheKey(params.config, params.resolution),
            // );
            // const lastBar = oldBars?.[oldBars.length - 1];
            // if (!lastBar || bar.time > lastBar.time) {
            //   this.barCache.set(
            //     this.getBarCacheKey(params.config, params.resolution),
            //     [...(oldBars ?? []), bar],
            //   );
            // }
            params.onTick(bar);
          },
          PerpsDatefeed.priceMultiplier,
          // lastBar?.close
          //   ? lastBar?.close / PerpsDatefeed.priceMultiplier
          //   : null,
          params.interval.includes('s')
            ? Number(params.interval.replace('s', ''))
            : params.interval.includes('m')
              ? Number(params.interval.replace('m', '')) * 60
              : params.interval.includes('h')
                ? Number(params.interval.replace('h', '')) * 60 * 60
                : params.interval.includes('d')
                  ? Number(params.interval.replace('d', '')) * 60 * 60 * 24
                  : params.interval.includes('w')
                    ? Number(params.interval.replace('w', '')) *
                      60 *
                      60 *
                      24 *
                      7
                    : params.interval.includes('M')
                      ? Number(params.interval.replace('M', '')) *
                        60 *
                        60 *
                        24 *
                        30
                      : 1,
        );
        if (
          lastBar?.time &&
          lastBar?.open &&
          lastBar?.high &&
          lastBar?.low &&
          lastBar?.close &&
          lastBar?.volume
        ) {
          agg.push([
            {
              time: lastBar.time,
              px: String(lastBar.open / PerpsDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.high / PerpsDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.low / PerpsDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.close / PerpsDatefeed.priceMultiplier),
              sz: '0',
            },
          ]);
        }
        const subscription = await hyperliquidService.subscribeToTrades(
          decodeURIComponent(params.config.symbol),
          (orderBook) => {
            agg.push(orderBook);
          },
        );
        return () => subscription.unsubscribe();

        // const subscription = createPerpsCandleWebSocket({
        //   perpId: params.config.name,
        //   interval: params.interval,
        //   // eslint-disable-next-line @typescript-eslint/no-explicit-any
        // }).subscribe((message: any) => {
        //   const oldBars = this.barCache.get(
        //     this.getBarCacheKey(params.config, params.resolution),
        //   );
        //   const lastBar = oldBars?.[oldBars.length - 1];
        //   console.log('message: ', message);
        //   const candles = message.data?.candles;
        //   candles?.forEach(
        //     (candle: {
        //       t: number;
        //       o: string;
        //       c: string;
        //       h: string;
        //       l: string;
        //       v: string;
        //     }) => {
        //       const bar = this.candleToBar({
        //         time: candle.t,
        //         open:
        //           lastBar?.close ??
        //           parseFloat(candle.o) * PerpsDatefeed.priceMultiplier,
        //         close: parseFloat(candle.c) * PerpsDatefeed.priceMultiplier,
        //         high: parseFloat(candle.h) * PerpsDatefeed.priceMultiplier,
        //         low: parseFloat(candle.l) * PerpsDatefeed.priceMultiplier,
        //         volume: parseFloat(candle.v),
        //       });
        //       if (!lastBar || candle.t > lastBar.time) {
        //         this.barCache.set(
        //           this.getBarCacheKey(params.config, params.resolution),
        //           [...(oldBars ?? []), bar],
        //         );
        //       }
        //       params.onTick(bar);
        //     },
        //   );
        // });
        // }

        // const unsubscribe = await hyperliquidService.subscribeToCandles(
        //   params.config.address,
        //   params.interval as CandleSnapshotParameters['interval'],
        //   (candle) => {
        //     const oldBars = this.barCache.get(
        //       this.getBarCacheKey(params.config, params.resolution),
        //     );
        //     const lastBar = oldBars?.[oldBars.length - 1];
        //     console.log(oldBars);
        //     const bar = this.candleToBar({
        //       time: candle.t,
        //       open:
        //         lastBar?.close ??
        //         parseFloat(candle.o) * PerpsDatefeed.priceMultiplier,
        //       close: parseFloat(candle.c) * PerpsDatefeed.priceMultiplier,
        //       high: parseFloat(candle.h) * PerpsDatefeed.priceMultiplier,
        //       low: parseFloat(candle.l) * PerpsDatefeed.priceMultiplier,
        //       volume: parseFloat(candle.v),
        //     });
        //     this.barCache.set(
        //       this.getBarCacheKey(params.config, params.resolution),
        //       [...(oldBars ?? []), bar],
        //     );
        //     params.onTick(bar);
        //   },
        // );

        // return () => unsubscribe.unsubscribe();
      },
      candleToBar: (candle: TradingViewBar): Bar => {
        return candle;
      },
      getBarCacheKey: (
        config: PerpsDatefeedConfig,
        resolution: ResolutionString,
      ) => {
        return `${config.address}-${config.marketName}-${resolution}`;
      },
    });
  }

  resolveSymbol(
    _symbolName: string,
    onSymbolResolvedCallback: ResolveCallback,
  ) {
    setTimeout(() => {
      onSymbolResolvedCallback({
        ticker: this.config.symbol,
        name: this.config.symbol,
        description: this.config.displaySymbol ?? this.config.symbol,
        type: 'crypto',
        session: '24x7',
        timezone: 'Etc/UTC',
        exchange: this.config.marketName,
        listed_exchange: this.config.marketName,
        format: 'price',
        minmov: 1,
        pricescale: 100,
        has_seconds: true,
        seconds_multipliers: ['1', '5', '15', '30'],
        has_intraday: true,
        intraday_multipliers: [
          '1',
          '3',
          '5',
          '15',
          '30',
          '60',
          '120',
          '240',
          '480',
          '720',
        ],
        has_daily: true,
        daily_multipliers: ['1', '3'],
        has_weekly_and_monthly: true,
        weekly_multipliers: ['1'],
        monthly_multipliers: ['1'],
        has_ticks: false,
        visible_plots_set: 'ohlc',
        supported_resolutions: this.configurationData.supported_resolutions,
        volume_precision: 2,
        data_status: 'streaming',
      });
    }, 0);
  }

  getMarks(
    _symbolInfo: LibrarySymbolInfo,
    from: number,
    to: number,
    onDataCallback: GetMarksCallback<Mark>,
    _resolution: ResolutionString,
  ) {
    console.log('getMarks: ', from, to);
    if (!this.config.walletAddress) {
      onDataCallback([]);
      return;
    }
    fetchTradeIndicators({
      token_mint: this.config.address,
      wallet_address: this.config.walletAddress,
      start_time: from,
      end_time: to,
      chain: this.config.chain,
      type: this.config.type,
    }).then((res) => {
      const pills = res.pills
        .sort((a, b) => b.timestamp - a.timestamp)
        .map((i) => {
          const mark: Mark = {
            id: i.timestamp,
            time: i.timestamp,
            color:
              i.action === 'open_long' || i.action === 'close_short'
                ? {
                    background: '#00B271CC',
                    border: '#00B271',
                  }
                : {
                    background: '#E23658CC',
                    border: '#E23658',
                  },
            // $${numbro(
            //   i.amount_usd,
            // ).format({
            //   thousandSeparated: true,
            //   mantissa: 2,
            // })}
            text: `${formatUnderlinedString(i.action)} at ${formatNumber({
              amount: i.price_usd,
              output: 'currency',
            })}`,
            label:
              i.action === 'open_long' || i.action === 'close_short'
                ? 'B'
                : 'S',
            labelFontColor: 'white',
            minSize: 20,
            borderWidth: 0,
            hoveredBorderWidth: 0,
          };
          return mark;
        });
      console.log(pills);
      onDataCallback(pills);
    });
  }
}
