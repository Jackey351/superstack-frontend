import {
  BaseToken,
  LeverageType,
  TokenChain,
  OrderType,
  PricingMethod,
  TokenView,
  TradeSide,
  TradeIntent,
} from '../types';
import BigNumber from 'bignumber.js';
import {
  LighterPerpsMarketStats,
  OrderBookDetail,
  LighterAccountData,
  LighterMarginMode,
} from '@/services/lighter/types';
import {
  checkLighterPerpsPriceIsValid,
  checkLighterPerpsSizeIsValid,
} from '@/lib/perpsPriceFormatter';

interface LighterPerpsParams {
  symbol?: string;
  marketId?: number;
  chain: TokenChain.LighterPerps;
  perpsMarketsStats: Record<string, LighterPerpsMarketStats> | undefined | null;
  perpsOrderBookMetas:
    | Record<string, OrderBookDetail | undefined>
    | undefined
    | null;
  accountData: LighterAccountData | undefined | null;
}

export function getLighterCoinInfo(
  params: LighterPerpsParams,
): TokenView | undefined {
  switch (params.chain) {
    case TokenChain.LighterPerps: {
      const {
        perpsMarketsStats,
        perpsOrderBookMetas,
        symbol,
        marketId,
        accountData,
      } = params as LighterPerpsParams;

      const meta = Object.values(perpsOrderBookMetas ?? {}).find((detail) => {
        return symbol !== undefined
          ? detail?.symbol === symbol
          : detail?.market_id === marketId;
      });
      const stats = perpsMarketsStats?.[meta?.market_id ?? ''];

      if (stats && meta) {
        const dex = 'lighter';
        const position = accountData?.positions?.[meta?.market_id ?? ''];
        return {
          id: `lighter_perps_${symbol}`,
          isTruelyResolved: true,
          symbol: meta.symbol,
          displaySymbol: meta.symbol,
          pairNameForHypercore: '',
          universeName: '',
          hyperevmAddress: undefined,
          hyperevmDecimals: 0,
          imageUrl: `https://app.hyperliquid.xyz/coins/${symbol}.svg`,
          priceDecimals: meta.price_decimals,
          sizeDecimals: meta.size_decimals,
          hyperliquidWeiDecimals: 0,
          maxPriceSignificantFigures: -1,
          currentPriceInUSD: stats.mark_price,
          currentMarketCapInUSD: '1',
          address: meta.symbol,
          chain: TokenChain.LighterPerps,
          availableBasePayTokens: [
            BaseToken.LighterPerpsUSDC,
            BaseToken.HyperPerpsUSDC,
            BaseToken.HyperSpotUSDC,
          ],
          lighterMarketId: meta.market_id,
          hyperliquidCoinIndex: -1,
          collateralTokenIndex: -1,
          hyperliquidCoinSymtemAddressIndex: -1,
          hyperliquidMetaIndex: -1,
          hyperliquidMarginTableId: -1,
          minimumOrderSizeInNative: meta.min_base_amount,
          hasPosition: !!position,
          positionSide: position?.sign === 1 ? TradeSide.Long : TradeSide.Short,
          balanceInNative: BigNumber(position?.position ?? '0').toString(),
          balanceInUSD: BigNumber(position?.position_value ?? '0').toString(),
          tradableBalanceInNative: BigNumber(
            position?.position ?? '0',
          ).toString(),
          tradableBalanceInUSD: BigNumber(
            position?.position_value ?? '0',
          ).toString(),
          withdrawableBalanceInNative: BigNumber(
            position?.position ?? '0',
          ).toString(),
          withdrawableBalanceInUSD: BigNumber(
            position?.position_value ?? '0',
          ).toString(),
          maxLeverage: BigNumber(
            10000 / Number(meta.min_initial_margin_fraction),
          )
            .dp(0)
            .toNumber(),
          leverage: position
            ? BigNumber(100 / Number(position?.initial_margin_fraction))
                .dp(0)
                .toNumber()
            : BigNumber(10000 / Number(meta.default_initial_margin_fraction))
                .dp(0)
                .toNumber(),
          leverageType:
            position?.margin_mode === LighterMarginMode.ISOLATED
              ? LeverageType.ISOLATED
              : LeverageType.CROSS,
          availableLeverageTypes: [LeverageType.CROSS, LeverageType.ISOLATED],
          availableOrderTypes: {
            [TradeIntent.Open]: [
              OrderType.MARKET,
              OrderType.LIMIT,
              OrderType.STOP_LIMIT,
              OrderType.STOP_MARKET,
              OrderType.SCALE,
              OrderType.TWAP,
            ],
            [TradeIntent.Close]: [OrderType.MARKET, OrderType.LIMIT],
          },
          availableUnifiedModeOrderTypes: {
            [TradeIntent.Open]: [],
            [TradeIntent.Close]: [],
          },
          availablePricingMethods: [PricingMethod.Price],
          sellInitialsInNative: '',
          dex,
          tpslAvailable: true,
          tifAvailable: true,
          reduceOnlyAvailable: true,
          TIFAvailable: (orderType) => {
            return [OrderType.LIMIT, OrderType.SCALE].includes(orderType);
          },
          validators: {
            price: (value) => {
              return checkLighterPerpsPriceIsValid(value, meta.price_decimals);
            },
            size: (value) => {
              return checkLighterPerpsSizeIsValid(value, meta.size_decimals);
            },
          },
          isBaseToken: false,
          isSOL: false,
          isSolanaUSDC: false,
          isHype: false,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: false,
          isLighterPerpsUSDC: false,
        } as const;
      }
      break;
    }
  }
}
