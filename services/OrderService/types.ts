import { UseFormReturn } from 'react-hook-form';
import { orderSchema } from './formSchema';
import { z } from 'zod';
import { useTradeCalculator } from './hooks/useTradeCalculator';
import { IClosePositionParams } from './hooks/order/useClosePosition';
import { ICancelOrderParams } from './hooks/order/useCancelOrder';
import { useFormHandlers } from './hooks/useFormHandlers';
import { ICancelTwapOrderParams } from './hooks/order/useCancelTwapOrder';
import { usePlacePositionTPSLOrder } from './hooks/order/usePlacePositionTPSLOrder';

export enum TokenChain {
  Solana = 'solana',
  HyperPerps = 'hyperperps',
  HyperCore = 'hypercore',
  HyperEVM = 'hyperevm',
  LighterPerps = 'lighterPerps',
}
export enum BaseToken {
  SOL = 'SOL',
  HyperPerpsUSDC = 'HyperPerpsUSDC',
  HyperSpotUSDC = 'HyperSpotUSDC',
  HyperSpotUSDE = 'HyperSpotUSDE',
  HyperSpotUSDH = 'HyperSpotUSDH',
  HYPE = 'HYPE',
  SolanaUSDC = 'SolanaUSDC',
  LighterPerpsUSDC = 'LighterPerpsUSDC',
  Placeholder = 'Placeholder',
}
export enum OrderType {
  MARKET = 'Market',
  LIMIT = 'Limit',
  STOP_LIMIT = 'Stop Limit',
  STOP_MARKET = 'Stop Market',
  TAKE_PROFIT_MARKET = 'Take Market',
  TAKE_PROFIT_LIMIT = 'Take Limit',
  SCALE = 'Scale',
  TWAP = 'TWAP',
}
export enum TradeSide {
  Long = 'Long',
  Short = 'Short',
}
export enum TradeIntent {
  Open = 'Open',
  Close = 'Close',
}
export interface TradeAction {
  side: TradeSide;
  intent: TradeIntent;
}
export enum LeverageType {
  CROSS = 'Cross',
  ISOLATED = 'Isolated',
}
export enum PricingMethod {
  Price = 'Price',
  MarketCap = 'MarketCap',
}
export enum HyperTIF {
  GTC = 'Gtc',
  IOC = 'Ioc',
  ALO = 'Alo',
}
export interface TokenView {
  id: string;
  isTruelyResolved: boolean;
  symbol: string;
  displaySymbol: string;
  pairNameForHypercore: string;
  universeName: string;
  hyperevmAddress: `0x${string}` | undefined;
  imageUrl: string;
  priceDecimals: number;
  sizeDecimals: number;
  hyperevmDecimals: number;
  hyperliquidWeiDecimals: number;
  maxPriceSignificantFigures: number;
  currentPriceInUSD: string;
  currentMarketCapInUSD: string;
  address: string;
  chain: TokenChain;
  availableBasePayTokens: BaseToken[];
  lighterMarketId: number;
  collateralTokenIndex: number;
  hyperliquidCoinIndex: number;
  hyperliquidCoinSymtemAddressIndex: number;
  hyperliquidMetaIndex: number;
  hyperliquidMarginTableId: number;
  minimumOrderSizeInNative: string;
  positionSide: TradeSide;
  hasPosition: boolean;
  balanceInNative: string;
  balanceInUSD: string;
  tradableBalanceInNative: string;
  tradableBalanceInUSD: string;
  withdrawableBalanceInNative: string;
  withdrawableBalanceInUSD: string;
  maxLeverage: number;
  leverage: number;
  leverageType: LeverageType;
  availableLeverageTypes: LeverageType[];
  availableOrderTypes: {
    [TradeIntent.Open]: OrderType[];
    [TradeIntent.Close]: OrderType[];
  };
  availableUnifiedModeOrderTypes: {
    [TradeIntent.Open]: OrderType[];
    [TradeIntent.Close]: OrderType[];
  };
  availablePricingMethods: PricingMethod[];
  sellInitialsInNative: string;
  dex: string;
  tpslAvailable: boolean;
  tifAvailable: boolean;
  reduceOnlyAvailable: boolean;
  TIFAvailable: (orderType: OrderType) => boolean;
  validators: {
    price?: (value: string) => boolean;
    size?: (value: string) => boolean;
  };
  isBaseToken: boolean;
  isSOL: boolean;
  isSolanaUSDC: boolean;
  isHype: boolean;
  isHyperPerpsUSDC: boolean;
  isHyperSpotUSDC: boolean;
  isLighterPerpsUSDC: boolean;
}

export interface IOrderServiceContext {
  active: boolean;
  orderType: OrderType;
  setOrderType: (orderType: OrderType) => void;
  tradeAction: TradeAction;
  baseTokenList: TokenView[];
  payToken: TokenView;
  receiveToken: TokenView;
  tradingToken: TokenView;
  isOpenPosition: boolean;
  isLongOrder: boolean;
  bridgeExchangeInfo: {
    solAmountToExchangedInNative: number | undefined;
    targetAmountToReceiveInNative: number | undefined;
    targetTokenSymbol: string;
  } | null;
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  calculator: ReturnType<typeof useTradeCalculator>;
  placeMarketOrder: (shouldShowToast?: boolean) => Promise<string | undefined>;
  placeLimitOrder: (shouldShowToast?: boolean) => Promise<string | undefined>;
  placeTPSLOrder: (shouldShowToast?: boolean) => Promise<string | undefined>;
  placeScaleOrder: (shouldShowToast?: boolean) => Promise<string | undefined>;
  placeTwapOrder: (shouldShowToast?: boolean) => Promise<string | undefined>;
  placePositionTPSLOrder: ReturnType<typeof usePlacePositionTPSLOrder>;
  cancelOrder: (params: ICancelOrderParams) => Promise<void>;
  cancelTwapOrder: (params: ICancelTwapOrderParams) => Promise<void>;
  closePosition: (params: IClosePositionParams) => Promise<string | undefined>;
  formHandlers: ReturnType<typeof useFormHandlers>;
  isAutoBorrow: boolean;
  setIsAutoBorrow: (isAutoBorrow: boolean) => void;
  isAutoRepay: boolean;
  setIsAutoRepay: (isAutoRepay: boolean) => void;
}
