import {
  BaseToken,
  TokenChain,
  TokenView,
  TradeSide,
  LeverageType,
  OrderType,
  PricingMethod,
  TradeIntent,
} from '@/services/OrderService/types';
import BigNumber from 'bignumber.js';
import { SolanaTokenParams } from './types';

export function createSolanaToken(params: SolanaTokenParams) {
  const token: TokenView = {
    id: `solana_${params.symbol}`,
    isTruelyResolved: true,
    symbol: params.symbol ?? '',
    displaySymbol: params.symbol ?? '',
    pairNameForHypercore: '',
    universeName: '',
    hyperevmAddress: undefined,
    imageUrl: params.imageUrl ?? '',
    priceDecimals: params.decimals ?? 0,
    sizeDecimals: params.decimals ?? 0,
    hyperliquidWeiDecimals: 0,
    hyperevmDecimals: 0,
    maxPriceSignificantFigures: 100,
    currentPriceInUSD: BigNumber(params.priceUsd ?? '0').toString(),
    currentMarketCapInUSD: BigNumber(params.marketCapUsd ?? '0').toString(),
    address: params.tokenMint ?? '',
    chain: TokenChain.Solana,
    availableBasePayTokens: [BaseToken.SOL, BaseToken.SolanaUSDC],
    lighterMarketId: -1,
    collateralTokenIndex: -1,
    hyperliquidCoinIndex: -1,
    hyperliquidCoinSymtemAddressIndex: -1,
    hyperliquidMetaIndex: -1,
    hyperliquidMarginTableId: -1,
    minimumOrderSizeInNative: '0',
    positionSide: TradeSide.Long,
    balanceInNative: String(params.balanceInNative ?? '0'),
    balanceInUSD: BigNumber(params.balanceInNative ?? '0')
      .multipliedBy(params.priceUsd ?? '0')
      .toString(),
    tradableBalanceInNative: String(params.balanceInNative ?? '0'),
    tradableBalanceInUSD: BigNumber(params.balanceInNative ?? '0')
      .multipliedBy(params.priceUsd ?? '0')
      .toString(),
    withdrawableBalanceInNative: String(params.balanceInNative ?? '0'),
    withdrawableBalanceInUSD: BigNumber(params.balanceInNative ?? '0')
      .multipliedBy(params.priceUsd ?? '0')
      .toString(),
    hasPosition: BigNumber(params.balanceInNative ?? '0').isGreaterThan(0),
    maxLeverage: 0,
    leverage: 1,
    leverageType: LeverageType.ISOLATED,
    availableLeverageTypes: [],
    availableOrderTypes: {
      [TradeIntent.Open]: [OrderType.MARKET, OrderType.LIMIT],
      [TradeIntent.Close]: [OrderType.MARKET, OrderType.LIMIT],
    },
    availableUnifiedModeOrderTypes: {
      [TradeIntent.Open]: [],
      [TradeIntent.Close]: [],
    },
    availablePricingMethods: [PricingMethod.Price, PricingMethod.MarketCap],
    sellInitialsInNative: params.sellInitialsInNative ?? '',
    dex: params.dex ?? '',
    tpslAvailable: false,
    tifAvailable: false,
    reduceOnlyAvailable: false,
    TIFAvailable: () => false,
    validators: {},
    isBaseToken: false,
    isSOL: false,
    isSolanaUSDC: false,
    isHype: false,
    isHyperPerpsUSDC: false,
    isHyperSpotUSDC: false,
    isLighterPerpsUSDC: false,
  };
  return token;
}
