import type {
  Bar,
  GetMarksCallback,
  LibrarySymbolInfo,
  Mark,
  ResolutionString,
  ResolveCallback,
} from '@/public/charting_library';
import { toHyperliquidInterval } from './intervals';
import { Datafeed } from './Datafeed';
import { hyperliquidService, TradingViewBar } from '@/services/hyperliquid';
import { CandleSnapshotParameters } from '@nktkas/hyperliquid';
import { ITradingViewChartSettings } from '../TVChart/types';
import { TickCandleAggregator } from './TickCandleAggregator';
import { TVLatestPriceEvent } from '../TVChart/utils/events';
import { fetchCandleData, fetchTradeIndicators } from '@/api/spotDetail';
import { formatNumber } from '@/components/DisplayNumber';

export interface HyperCoreDatefeedConfig {
  tokenMint: string;
  walletAddress: string;
  chain: 'solana' | 'hyperevm' | 'hypercore';
  symbol: string;
  exchange: string;
  universeName: string;
  sizeDecimals: number;
  type: 'spot' | 'perp';
}

export class HyperCoreDatefeed extends Datafeed<
  HyperCoreDatefeedConfig,
  TradingViewBar
> {
  static priceMultiplier = 10000000;

  settings: ITradingViewChartSettings;

  constructor(
    config: HyperCoreDatefeedConfig,
    settings: ITradingViewChartSettings,
  ) {
    super({
      config,
      supportsMarks: true,
      supportedResolutions: [
        '1S',
        '5S',
        '15S',
        '30S',
        '1',
        '5',
        '15',
        '30',
        '60',
        '240',
        '480',
        '720',
        'D',
        '3D',
        '1W',
        '1M',
      ],
      toAPIInterval: toHyperliquidInterval,
      fetchCandleData: async (params) => {
        if (
          params.interval === '1s' ||
          params.interval === '5s' ||
          params.interval === '15s' ||
          params.interval === '30s'
        ) {
          return await fetchCandleData({
            pool_address: params.config.universeName,
            interval: params.interval,
            // start_time: params.start_time,
            end_in_millis: Number(`${params.end_time}000`),
            chain: 'hypercore',
          }).then((res) => {
            return {
              data: res.data
                .toSorted((a, b) => a.t - b.t)
                .map((item) => ({
                  time: item.t,
                  open: item.o,
                  high: item.h,
                  low: item.l,
                  close: item.c,
                  volume: item.v,
                })),
              hasMore: res.hasMore,
            };
          });
        }
        return hyperliquidService.tradingView
          .getBars(
            params.config.universeName,
            params.interval as CandleSnapshotParameters['interval'],
            params.start_time * 1000,
            params.end_time * 1000,
            true,
          )
          .then((res) => {
            return {
              data: res
                .filter(
                  (item) =>
                    !(
                      params.config.universeName === '@142' &&
                      item.time < 1739577600000
                    ),
                )
                .toSorted((a, b) => a.time - b.time),
              hasMore: res.length > 0,
            };
          });
      },
      subscribeBar: async (params) => {
        if (!this.subscribeFunctions.has(params.listenerGuid)) {
          return () => {};
        }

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
            if (bar.close) {
              const event = new TVLatestPriceEvent(
                bar.close / HyperCoreDatefeed.priceMultiplier,
                params.config.symbol,
              );
              window.dispatchEvent(
                new CustomEvent(TVLatestPriceEvent.type, {
                  detail: event,
                }),
              );
            }
          },
          HyperCoreDatefeed.priceMultiplier,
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
              px: String(lastBar.open / HyperCoreDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.high / HyperCoreDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.low / HyperCoreDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.close / HyperCoreDatefeed.priceMultiplier),
              sz: '0',
            },
          ]);
        }

        const subscription = await hyperliquidService.subscribeToTrades(
          decodeURIComponent(params.config.universeName),
          (orderBook) => {
            agg.push(orderBook);
          },
        );

        return () => subscription.unsubscribe();

        //   const unsubscribe = await hyperliquidService.subscribeToCandles(
        //     params.config.universeName,
        //     params.interval as CandleSnapshotParameters['interval'],
        //     (candle) => {
        //       params.onTick(
        //         this.candleToBar({
        //           time: candle.t,
        //           open: parseFloat(candle.o),
        //           close: parseFloat(candle.c),
        //           high: parseFloat(candle.h),
        //           low: parseFloat(candle.l),
        //           volume: parseFloat(candle.v),
        //         }),
        //       );
        //     },
        //   );
        //   return () => unsubscribe.unsubscribe();
      },
      candleToBar: (
        candle: TradingViewBar,
        prevCandle?: TradingViewBar,
        prevBar?: Bar,
        nextCandle?: TradingViewBar,
        useNativeData?: boolean,
      ): Bar => {
        return {
          time: candle.time,
          open:
            !useNativeData && prevCandle
              ? this.getPrice(prevCandle, 'close')
              : !useNativeData && prevBar
                ? prevBar.close
                : this.getPrice(candle, 'open'),
          high:
            !useNativeData && prevCandle
              ? Math.max(
                  this.getPrice(candle, 'high'),
                  this.getPrice(prevCandle, 'close'),
                  nextCandle
                    ? this.getPrice(nextCandle, 'open')
                    : this.getPrice(candle, 'high'),
                )
              : !useNativeData && prevBar
                ? Math.max(this.getPrice(candle, 'high'), prevBar.close)
                : this.getPrice(candle, 'high'),
          low:
            !useNativeData && prevCandle
              ? Math.min(
                  this.getPrice(candle, 'low'),
                  this.getPrice(prevCandle, 'close'),
                  nextCandle
                    ? this.getPrice(nextCandle, 'open')
                    : this.getPrice(candle, 'low'),
                )
              : !useNativeData && prevBar
                ? Math.min(this.getPrice(candle, 'low'), prevBar.close)
                : this.getPrice(candle, 'low'),
          close:
            !useNativeData && nextCandle
              ? this.getPrice(nextCandle, 'open')
              : this.getPrice(candle, 'close'),
          volume: this.getPrice(candle, 'volume'),
        };
      },
      getBarCacheKey: (
        config: HyperCoreDatefeedConfig,
        resolution: ResolutionString,
      ) => {
        return `${config.universeName}-${resolution}`;
      },
    });

    this.settings = settings;
  }

  resolveSymbol(
    _symbolName: string,
    onSymbolResolvedCallback: ResolveCallback,
  ) {
    setTimeout(() => {
      onSymbolResolvedCallback({
        ticker: this.config.symbol ?? '',
        name: this.config.symbol ?? '',
        description: this.config.symbol ?? '',
        type: 'crypto',
        session: '24x7',
        timezone: 'Etc/UTC',
        exchange: this.config.exchange ?? 'Superstack',
        listed_exchange: this.config.exchange ?? 'Superstack',
        format: 'price',
        minmov: 1,
        pricescale: 1,
        has_seconds: true,
        seconds_multipliers: ['1', '5', '15', '30'],
        has_intraday: true,
        intraday_multipliers: ['1', '5', '15', '30', '60', '240', '480', '720'],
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
      token_mint: this.config.tokenMint,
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
              i.action === 'buy'
                ? {
                    background: '#00B271',
                    border: '#00B271',
                  }
                : {
                    background: '#E23658',
                    border: '#E23658',
                  },
            // $${numbro(
            //   i.amount_usd,
            // ).format({
            //   thousandSeparated: true,
            //   mantissa: 2,
            // })}
            text: `${i.action === 'buy' ? 'Bought' : 'Sold'} at ${formatNumber({
              amount: i.price_usd,
              output: 'currency',
            })}`,
            label: i.action === 'buy' ? 'B' : 'S',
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

  private getPrice(
    candle: TradingViewBar,
    key: 'open' | 'close' | 'high' | 'low' | 'volume',
  ) {
    let price = 0;
    switch (key) {
      case 'open': {
        if (this.settings.type === 'mcap') {
          price = candle.open;
        } else {
          price = candle.open;
        }
        break;
      }
      case 'close': {
        if (this.settings.type === 'mcap') {
          price = candle.close;
        } else {
          price = candle.close;
        }
        break;
      }
      case 'high': {
        if (this.settings.type === 'mcap') {
          price = candle.high;
        } else {
          price = candle.high;
        }
        break;
      }
      case 'low': {
        if (this.settings.type === 'mcap') {
          price = candle.low;
        } else {
          price = candle.low;
        }
        break;
      }
      case 'volume': {
        price = candle.volume / HyperCoreDatefeed.priceMultiplier;
        break;
      }
    }
    if (this.settings.currency === 'sol') {
      price = price / 1;
    }
    return this.settings.type === 'price'
      ? price * HyperCoreDatefeed.priceMultiplier
      : price;
  }
}
