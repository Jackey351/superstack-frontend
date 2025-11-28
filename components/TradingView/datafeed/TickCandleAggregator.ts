export class TickCandleAggregator {
  private tickBuffer: {
    time: number;
    price: number;
    sz: number;
  }[] = [];
  private lastClose: number | null = null;
  private lastSecMs: number | null = null;

  constructor(
    private onBar: (o: {
      time: number;
      open: number;
      high: number;
      low: number;
      close: number;
      volume: number;
    }) => void,
    private priceMultiplier: number,
    // private initialClose: number | null,
    private interval: number,
  ) {}

  public push(orderBook: { time: number; px: string; sz: string }[]) {
    const ticks = orderBook.map((o) => ({
      time: Number(o.time),
      price: Number(o.px),
      sz: Number(o.sz),
    }));
    const counter: Record<number, number> = {};

    let processedTicks = ticks;
    [...new Set(ticks.map((tick) => tick.time))].forEach(
      (uniqueTime: number) => {
        processedTicks = processedTicks.map((t) => {
          const rawTime = t.time;
          let time;
          if (rawTime === uniqueTime) {
            const prevCount = counter[rawTime] ?? 0;
            counter[rawTime] = prevCount + 1;
            time = rawTime + prevCount;
          } else {
            time = rawTime;
          }
          return { ...t, time };
        });
      },
    );

    processedTicks
      .map((t) => {
        const rawTime = t.time;
        let time;
        if (rawTime === ticks[0].time) {
          const prevCount = counter[rawTime] ?? 0;
          counter[rawTime] = prevCount + 1;
          time = rawTime + prevCount;
        } else {
          time = rawTime;
        }
        return { ...t, time };
      })
      .forEach((t) => {
        const secMs =
          Math.floor(t.time / this.interval / 1000) * this.interval * 1000;
        if (this.lastSecMs === null) {
          this.lastSecMs = secMs;
          // this.lastClose = this.initialClose;
        }

        if (secMs === this.lastSecMs) {
          this.tickBuffer.push(t);
          this.flushCandle();
        } else if (secMs > this.lastSecMs) {
          this.lastClose = this.tickBuffer.slice(-1)[0]?.price;
          this.tickBuffer = [t];
          this.flushCandle();
          this.lastSecMs = secMs;
        }
      });
  }

  private flushCandle() {
    if (this.tickBuffer.length === 0 || this.lastSecMs === null) return;

    const c = {
      time: this.tickBuffer[0].time,
      open: this.lastClose ?? this.tickBuffer[0].price,
      close: this.tickBuffer.slice(-1)[0].price,
      high: Math.max(...this.tickBuffer.map((tick) => tick.price)),
      low: Math.min(
        ...[
          ...this.tickBuffer.map((tick) => tick.price),
          ...(this.lastClose ? [this.lastClose] : []),
        ],
      ),
      volume: this.tickBuffer.reduce((sum, t) => sum + t.sz, 0),
    };

    const bar = {
      time: c.time,
      open: c.open * this.priceMultiplier,
      high: c.high * this.priceMultiplier,
      low: c.low * this.priceMultiplier,
      close: c.close * this.priceMultiplier,
      volume: c.volume,
    };
    this.onBar(bar);
  }

  public close() {
    this.flushCandle();
    this.tickBuffer = [];
    this.lastSecMs = null;
  }
}
