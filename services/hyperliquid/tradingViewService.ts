import {
  type InfoClient,
  CandleSnapshotParameters,
  CandleSnapshotResponse,
  L2BookResponse,
} from '@nktkas/hyperliquid';
import { TradingViewBar, TradingViewConfig } from './types';

export class TradingViewService {
  private client: InfoClient;

  constructor(client: InfoClient) {
    this.client = client;
  }

  public getConfig(): TradingViewConfig {
    return {
      supported_resolutions: [
        '1',
        '5',
        '15',
        '30',
        '60',
        '240',
        '1D',
        '1W',
        '1M',
      ],
      supports_marks: false,
      supports_time: true,
      supports_timescale_marks: false,
    };
  }

  public async getBars(
    coin: string,
    interval: CandleSnapshotParameters['interval'],
    from: number,
    to?: number,
    useNativeData?: boolean,
  ): Promise<TradingViewBar[]> {
    try {
      const candles = await this.client.candleSnapshot({
        coin,
        interval,
        startTime: from,
        endTime: to,
      });
      return this.convertCandlesToBars(candles, useNativeData);
    } catch (error) {
      console.error('Failed to fetch candles:', error);
      return [];
    }
  }

  private convertCandlesToBars(
    candles: CandleSnapshotResponse,
    useNativeData?: boolean,
  ): TradingViewBar[] {
    return candles.map((candle, index) => {
      const prevCandle = candles[index - 1];
      return {
        time: candle.t,
        open:
          !useNativeData && prevCandle
            ? parseFloat(prevCandle.c)
            : parseFloat(candle.o),
        high:
          !useNativeData && prevCandle
            ? Math.max(parseFloat(prevCandle.c), parseFloat(candle.h))
            : parseFloat(candle.h),
        low:
          !useNativeData && prevCandle
            ? Math.min(parseFloat(prevCandle.c), parseFloat(candle.l))
            : parseFloat(candle.l),
        close: parseFloat(candle.c),
        volume: parseFloat(candle.v || '0'),
      };
    });
  }

  public async getAvailableSymbols(): Promise<string[]> {
    try {
      const meta = await this.client.meta();
      return meta.universe.map((coin) => coin.name);
    } catch (error) {
      console.error('Failed to fetch available symbols:', error);
      return [];
    }
  }

  public async getL2BookData(coin: string): Promise<L2BookResponse | null> {
    try {
      const l2Book = await this.client.l2Book({ coin });
      return l2Book;
    } catch (error) {
      console.error('Failed to fetch L2 book data:', error);
      return null;
    }
  }
}
