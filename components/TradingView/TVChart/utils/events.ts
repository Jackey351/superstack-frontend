import { ITradingViewChartSettings } from '../types';

export enum TVLineKind {
  AverageBuy = 'averageBuy',
  AverageSell = 'averageSell',
  Limit = 'limit',
  OpenOrder = 'openOrder',
  OpenSLOrder = 'openSLOrder',
  OpenTPOrder = 'openTPOrder',
  TPTrigger = 'tpTrigger',
  SLTrigger = 'slTrigger',
  TPPrice = 'tpPrice',
  SLPrice = 'slPrice',
  LiquidationPrice = 'liquidationPrice',
  PositionLiquidationPrice = 'PositionLiquidationPrice',
}

export class TradingViewChartShowTradingviewAverageLineEvent {
  static readonly type = 'showTradingviewAverageLine';

  public readonly type: TVLineKind;
  public readonly priceUSD?: number;
  public readonly priceNative?: number;
  public readonly mcapUSD?: number;
  public readonly mcapNative?: number;

  constructor(params: {
    type: TVLineKind;
    priceUSD?: number;
    priceNative?: number;
    mcapUSD?: number;
    mcapNative?: number;
  }) {
    this.type = params.type;
    this.priceUSD = params.priceUSD;
    this.priceNative = params.priceNative;
    this.mcapUSD = params.mcapUSD;
    this.mcapNative = params.mcapNative;
  }
}

export class TVShowLineEvent {
  static readonly type = 'showTradingviewLine';

  public readonly priceUSD?: number;
  public readonly priceNative?: number;
  public readonly mcapUSD?: number;
  public readonly mcapNative?: number;
  public readonly draggable: boolean;
  public readonly kind: TVLineKind;
  public readonly text: string;
  public readonly orderId: string | number | undefined;

  constructor(params: {
    priceUSD?: number;
    priceNative?: number;
    mcapUSD?: number;
    mcapNative?: number;
    draggable: boolean;
    kind: TVLineKind;
    text: string;
    orderId: string | number | undefined;
  }) {
    this.priceUSD = params.priceUSD;
    this.priceNative = params.priceNative;
    this.mcapUSD = params.mcapUSD;
    this.mcapNative = params.mcapNative;
    this.draggable = params.draggable;
    this.kind = params.kind;
    this.text = params.text;
    this.orderId = params.orderId;
  }
}

export class TVHideLineEvent {
  static readonly type = 'hideTradingviewLine';

  public readonly kind: TVLineKind;
  public readonly orderId: string | number | undefined;

  constructor(params: {
    kind: TVLineKind;
    orderId: string | number | undefined;
  }) {
    this.kind = params.kind;
    this.orderId = params.orderId;
  }
}

export class TVLineMovedEvent {
  static readonly type = 'tradingviewLineMoved';

  public readonly priceUSD?: number;
  public readonly priceNative?: number;
  public readonly mcapUSD?: number;
  public readonly mcapNative?: number;
  public readonly kind: TVLineKind;

  constructor(params: {
    priceUSD?: number;
    priceNative?: number;
    mcapUSD?: number;
    mcapNative?: number;
    kind: TVLineKind;
  }) {
    this.priceUSD = params.priceUSD;
    this.priceNative = params.priceNative;
    this.mcapUSD = params.mcapUSD;
    this.mcapNative = params.mcapNative;
    this.kind = params.kind;
  }
}

export class TradingViewChartSettingsChangedEvent {
  static readonly type = 'tradingviewSettingsChanged';

  constructor(public readonly settings: ITradingViewChartSettings) {}
}

export class TradingViewChartMakingAmountInputTypeChangedEvent {
  static readonly type = 'tradingviewMakingAmountInputTypeChanged';

  constructor(public readonly type: 'price' | 'mcap') {}
}

export class TVCurrencyChangedEvent {
  static readonly type = 'tradingviewCurrencyChanged';

  constructor(public readonly currency: 'sol' | 'usd') {}
}

export class TVPriceTypeChangedEvent {
  static readonly type = 'tradingviewPriceTypeChanged';

  constructor(public readonly type: 'price' | 'mcap') {}
}

export class TVIntervalChangedEvent {
  static readonly type = 'tradingviewIntervalChanged';

  constructor(public readonly interval: string) {}
}

export class TVHLIntervalChangedEvent {
  static readonly type = 'tradingviewHLIntervalChanged';

  constructor(public readonly interval: string) {}
}

export class TVChartReadyEvent {
  static readonly type = 'tradingviewChartReady';
}

export class TVLatestPriceEvent {
  static readonly type = 'tradingviewLatestPrice';

  constructor(
    public readonly priceInUSD: number,
    public readonly symbol: string,
  ) {}
}
