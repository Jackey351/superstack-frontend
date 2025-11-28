import type {
  Bar,
  GetMarksCallback,
  LibrarySymbolInfo,
  Mark,
  ResolutionString,
  ResolveCallback,
} from '@/public/charting_library';
import { toSpotInterval } from './intervals';
import {
  CandleData,
  fetchCandleData,
  fetchTradeIndicators,
} from '@/api/spotDetail';
import { Datafeed } from './Datafeed';
import { ITradingViewChartSettings } from '../TVChart/types';
import { TickCandleAggregator } from './TickCandleAggregator';
import { TVLatestPriceEvent } from '../TVChart/utils/events';
import { createCandleWebSocket } from '@/lib/websocket/subscribes';
import { formatNumber } from '@/components/DisplayNumber';

export interface SpotDatefeedConfig {
  name: string;
  symbol: string;
  tokenMint: string;
  walletAddress: string;
  chain: 'solana' | 'hyperevm' | 'hypercore';
  currentPoolAddress: string;
  poolName: string;
  sizeDecimals: number;
  type: 'spot' | 'perp';
}

export class SpotDatefeed extends Datafeed<SpotDatefeedConfig, CandleData> {
  static priceMultiplier = 10000000;

  settings: ITradingViewChartSettings;

  constructor(config: SpotDatefeedConfig, settings: ITradingViewChartSettings) {
    super({
      config,
      supportsMarks: true,
      supportedResolutions: [
        '1S',
        '5S',
        '15S',
        '30S',
        '1',
        // '3',
        '5',
        '15',
        '30',
        '60',
        // '120',
        '240',
        '480',
        '720',
        'D',
        '3D',
        'W',
        'M',
      ],
      toAPIInterval: toSpotInterval,
      fetchCandleData: async (params) => {
        return await fetchCandleData({
          pool_address: params.config.currentPoolAddress,
          interval: params.interval,
          // start_time: params.start_time,
          end_in_millis: Number(`${params.end_time}000`),
          chain: this.config.chain,
        }).then((res) => {
          return {
            data: res.data.toSorted((a, b) => a.t - b.t),
            hasMore: res.hasMore,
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
            if (bar.close) {
              const event = new TVLatestPriceEvent(
                bar.close / SpotDatefeed.priceMultiplier,
                params.config.symbol,
              );
              window.dispatchEvent(
                new CustomEvent(TVLatestPriceEvent.type, {
                  detail: event,
                }),
              );
            }
          },
          SpotDatefeed.priceMultiplier,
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
              px: String(lastBar.open / SpotDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.high / SpotDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.low / SpotDatefeed.priceMultiplier),
              sz: '0',
            },
            {
              time: lastBar.time,
              px: String(lastBar.close / SpotDatefeed.priceMultiplier),
              sz: '0',
            },
          ]);
        }
        const subscription = createCandleWebSocket({
          poolAddress: params.config.currentPoolAddress,
          chain: this.config.chain,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        }).subscribe((orderBook: any) => {
          agg.push([
            {
              time: orderBook.data.timestamp,
              sz: String(orderBook.data.usd),
              px: String(orderBook.data.priceUsd),
            },
          ]);
        });
        return () => subscription.unsubscribe();

        // const subscription = await hyperliquidService.subscribeToTrades(
        //   decodeURIComponent(params.config.symbol),
        //   (orderBook) => {
        //     agg.push(orderBook);
        //   },
        // );
        // return () => subscription.unsubscribe();

        // if (!this.subscribeFunctions.has(params.listenerGuid)) {
        //   return () => {};
        // }
        // const oldBars = this.barCache.get(
        //   this.getBarCacheKey(params.config, params.resolution),
        // );
        // const lastBar = oldBars?.[oldBars.length - 1];
        // const start = lastBar
        //   ? lastBar.time / 1000
        //   : Math.floor(Date.now() / 1000) - 1;
        // const subscription = createCandleWebSocket({
        //   pool_address: params.config.currentPoolAddress,
        //   interval: params.interval,
        //   startTime: start,
        //   chain: this.config.chain,
        //   // eslint-disable-next-line @typescript-eslint/no-explicit-any
        // }).subscribe((message: any) => {
        //   console.log('message: ', message);
        //   const candle = message.data as CandleData;
        //   const bar = this.candleToBar(
        //     candle,
        //     undefined,
        //     oldBars?.[oldBars.length - 2],
        //   );
        //   if (!lastBar || candle.open_timestamp_seconds * 1000 > lastBar.time) {
        //     this.barCache.set(
        //       this.getBarCacheKey(params.config, params.resolution),
        //       [...(oldBars ?? []), bar],
        //     );
        //   }
        //   // params.onTick(bar);
        // });
        // return () => subscription.unsubscribe();
      },
      candleToBar: (
        candle: CandleData,
        prevCandle?: CandleData,
        prevBar?: Bar,
        nextCandle?: CandleData,
      ): Bar => {
        return {
          time: candle.t,
          open: prevCandle
            ? this.getPrice(prevCandle, 'close')
            : prevBar
              ? prevBar.close
              : this.getPrice(candle, 'open'),
          high: prevCandle
            ? Math.max(
                this.getPrice(candle, 'high'),
                this.getPrice(prevCandle, 'close'),
                nextCandle
                  ? this.getPrice(nextCandle, 'open')
                  : this.getPrice(candle, 'high'),
              )
            : prevBar
              ? Math.max(this.getPrice(candle, 'high'), prevBar.close)
              : this.getPrice(candle, 'high'),
          low: prevCandle
            ? Math.min(
                this.getPrice(candle, 'low'),
                this.getPrice(prevCandle, 'close'),
                nextCandle
                  ? this.getPrice(nextCandle, 'open')
                  : this.getPrice(candle, 'low'),
              )
            : prevBar
              ? Math.min(this.getPrice(candle, 'low'), prevBar.close)
              : this.getPrice(candle, 'low'),
          close: nextCandle
            ? this.getPrice(nextCandle, 'open')
            : this.getPrice(candle, 'close'),
          volume: this.getPrice(candle, 'volume'),
        };
      },
      getBarCacheKey: (
        config: SpotDatefeedConfig,
        resolution: ResolutionString,
      ) => {
        return `${config.currentPoolAddress}-${resolution}`;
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
        name: this.config.name ?? '',
        description: this.config.name ?? '',
        type: 'crypto',
        session: '24x7',
        timezone: 'Etc/UTC',
        exchange: this.config.poolName ?? 'Superstack',
        listed_exchange: this.config.poolName ?? 'Superstack',
        format: 'price',
        minmov: 1,
        pricescale: 1,
        has_seconds: true,
        seconds_multipliers: ['1', '5', '15', '30'],
        has_intraday: true,
        intraday_multipliers: [
          '1',
          // '3',
          '5',
          '15',
          '30',
          '60',
          // '120',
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
      onDataCallback(pills);
    });
  }

  private getPrice(
    candle: CandleData,
    key: 'open' | 'close' | 'high' | 'low' | 'volume',
  ) {
    let price = 0;
    switch (key) {
      case 'open': {
        if (this.settings.type === 'mcap') {
          price = candle.o;
        } else {
          price = candle.o;
        }
        break;
      }
      case 'close': {
        if (this.settings.type === 'mcap') {
          price = candle.c;
        } else {
          price = candle.c;
        }
        break;
      }
      case 'high': {
        if (this.settings.type === 'mcap') {
          price = candle.h;
        } else {
          price = candle.h;
        }
        break;
      }
      case 'low': {
        if (this.settings.type === 'mcap') {
          price = candle.l;
        } else {
          price = candle.l;
        }
        break;
      }
      case 'volume': {
        price = candle.v / SpotDatefeed.priceMultiplier;
        break;
      }
    }
    // if (this.settings.currency === 'sol') {
    //   price = price / candle.native_token_usd_price;
    // }
    return this.settings.type === 'price'
      ? price * SpotDatefeed.priceMultiplier
      : price;
  }
}
