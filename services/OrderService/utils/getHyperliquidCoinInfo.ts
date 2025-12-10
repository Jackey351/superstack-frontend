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
  checkPerpsPriceIsValid,
  checkPerpsSizeIsValid,
  formatPerpsPrice,
  formatPerpsSize,
} from '@/lib/perpsPriceFormatter';
import { PerpData } from '@/context/hyperliquid/useQueryPerpsData';
import {
  ActiveAssetDataResponse,
  SpotMetaAndAssetCtxsResponse,
  SpotMetaResponse,
} from '@nktkas/hyperliquid';
import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { HyperCoreMarketData } from '@/context/hyperliquid/useQuerySpotData';
import { USD_DECIMALS } from '@/constants';
import { getDisplaySymbolAndName } from '@/lib/utils';

interface HyperCoreParams {
  pairName?: string;
  universeName?: string;
  chain: TokenChain.HyperCore;
  hyperCoreMarketData: HyperCoreMarketData;
  spotBalances: HyperliquidUserData['spotState']['balances'];
}
interface HyperliquidPerpsParams {
  symbol: string;
  chain: TokenChain.HyperPerps;
  perpsPositions: HyperliquidUserData['perpsPositions'];
  perpsMarketDataList: PerpData[];
  activeAssetData: ActiveAssetDataResponse | undefined;
}

export function getHyperliquidCoinInfo(
  params: HyperCoreParams | HyperliquidPerpsParams,
): TokenView | undefined {
  switch (params.chain) {
    case TokenChain.HyperCore: {
      const { hyperCoreMarketData, spotBalances, pairName, universeName } =
        params;
      let token: SpotMetaResponse['tokens'][number] | undefined;
      let baseToken: SpotMetaResponse['tokens'][number] | undefined;
      let universe: SpotMetaResponse['universe'][number] | undefined;
      let assetCtx: SpotMetaAndAssetCtxsResponse[1][number] | undefined;

      if (universeName) {
        universe = hyperCoreMarketData.universe.find(
          (i) => i.name === universeName,
        );
        token = hyperCoreMarketData.tokens.find((i) => {
          return i.index === universe?.tokens[0];
        });
        baseToken = hyperCoreMarketData.tokens.find((i) => {
          return i.index === universe?.tokens[1];
        });
        assetCtx = hyperCoreMarketData.assetCtxs.find?.(
          (i) => i.coin === universe?.name,
        );
      } else if (pairName) {
        const [tokenName, baseTokenName] = pairName.split('_');
        token = hyperCoreMarketData.tokens.find((i) => {
          return i.name === tokenName;
        });
        if (!token && tokenName.startsWith('U')) {
          token = hyperCoreMarketData.tokens.find((i) => {
            return i.name === tokenName.slice(1);
          });
        }
        baseToken = hyperCoreMarketData.tokens.find((i) => {
          return i.name === baseTokenName;
        });
        universe = hyperCoreMarketData.universe.find(
          (i) =>
            i.tokens[0] === token?.index && i.tokens[1] === baseToken?.index,
        );
        assetCtx = hyperCoreMarketData.assetCtxs.find?.(
          (i) => i.coin === universe?.name,
        );
      }
      const position = spotBalances?.find((i) => i.coin === token?.name);
      const total = BigNumber(position?.total ?? '0');
      const withdrawable = BigNumber(position?.total ?? '0').minus(
        position?.hold ?? '0',
      );
      const tradable = BigNumber(
        formatPerpsSize(withdrawable, token?.szDecimals ?? 0),
      );

      const positionTotal = BigNumber(
        formatPerpsSize(
          BigNumber(position?.total ?? '0'),
          token?.szDecimals ?? 0,
        ),
      );

      if (token && universe) {
        const [displaySymbol] = getDisplaySymbolAndName(
          token.name,
          token.fullName ?? '',
        );
        let imageUrl = `https://app.hyperliquid.xyz/coins/${displaySymbol}_spot.svg`;
        if (['XAUT0', 'USDT0'].includes(token.name)) {
          imageUrl = `https://app.hyperliquid.xyz/coins/${displaySymbol.replace('0', '')}_spot.svg`;
        }
        if (['AAVE0', 'AVAX0', 'LINK0', 'BZEC'].includes(token.name)) {
          imageUrl = `https://app.hyperliquid.xyz/coins/${token.name}_spot.svg`;
        }

        return {
          isTruelyResolved: true,
          pairNameForHypercore: `${token.name}_${baseToken?.name}`,
          symbol: token.name,
          displaySymbol,
          hyperevmAddress: token.evmContract?.address,
          universeName: universe.name,
          imageUrl,
          priceDecimals: 8 - token.szDecimals,
          sizeDecimals: token.szDecimals,
          hyperevmDecimals:
            token.weiDecimals +
            (token.evmContract?.evm_extra_wei_decimals ?? 0),
          hyperliquidWeiDecimals: token.weiDecimals,
          maxPriceSignificantFigures: 5,
          minOrderSizeInNativeForHyperliquid:
            token.szDecimals === 0 ? '1' : `0.${'0'.repeat(token.szDecimals)}1`,
          currentPriceInUSD: formatPerpsPrice(
            BigNumber(assetCtx?.markPx || '0'),
            token.szDecimals,
            false,
          ),
          currentMarketCapInUSD: '1',
          address: token.tokenId,
          chain: TokenChain.HyperCore,
          availableBasePayTokens: [
            BaseToken.HyperSpotUSDC,
            BaseToken.HyperliquidUSDC,
          ],
          hyperliquidCoinIndex: universe.index + 10000,
          hyperliquidCoinSymtemAddressIndex: token.index,
          hyperliquidMetaIndex: universe.index,
          hyperliquidMarginTableId: -1,
          hasPosition: total.isGreaterThan(0),
          positionSide: TradeSide.Long,
          balanceInNative: positionTotal.abs().toString(),
          minimumOrderSizeInNative:
            token.szDecimals === 0
              ? '1'
              : `0.${'0'.repeat(token.szDecimals - 1)}1`,
          balanceInUSD: positionTotal
            .multipliedBy(assetCtx?.markPx || '0')
            .abs()
            .toString(),
          tradableBalanceInNative: tradable.toString(),
          tradableBalanceInUSD: tradable
            .multipliedBy(assetCtx?.markPx || '0')
            .dp(USD_DECIMALS, BigNumber.ROUND_DOWN)
            .toString(),
          withdrawableBalanceInNative: withdrawable.toString(),
          withdrawableBalanceInUSD: withdrawable
            .multipliedBy(assetCtx?.markPx || '0')
            .dp(USD_DECIMALS, BigNumber.ROUND_DOWN)
            .toString(),
          maxLeverage: 0,
          leverage: 0,
          leverageType: LeverageType.ISOLATED,
          availableLeverageTypes: [],
          availableOrderTypes: {
            [TradeIntent.Open]: [
              OrderType.MARKET,
              OrderType.LIMIT,
              OrderType.SCALE,
              OrderType.TWAP,
            ],
            [TradeIntent.Close]: [
              OrderType.MARKET,
              OrderType.LIMIT,
              OrderType.SCALE,
              OrderType.TWAP,
            ],
          },
          availablePricingMethods: [PricingMethod.Price],
          sellInitialsInNative: '',
          dex: '',
          tpslAvailable: false,
          tifAvailable: true,
          reduceOnlyAvailable: false,
          hyperTIFAvailable: (orderType) => {
            return [OrderType.LIMIT, OrderType.SCALE].includes(orderType);
          },
          validators: {
            price: (value) => {
              return checkPerpsPriceIsValid(value, token.szDecimals, false);
            },
            size: (value) => {
              return checkPerpsSizeIsValid(value, token.szDecimals);
            },
          },
          isBaseToken: false,
          isSOL: false,
          isSolanaUSDC: false,
          isHype: false,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: false,
        } as const;
      }
      break;
    }
    case TokenChain.HyperPerps: {
      const { perpsPositions, perpsMarketDataList, symbol, activeAssetData } =
        params as HyperliquidPerpsParams;

      const perpsMarketData = perpsMarketDataList?.find(
        (item) => item.name === symbol,
      );
      const position = perpsPositions.find((position) => {
        return position.position.coin === symbol;
      });

      if (perpsMarketData) {
        let dex = 'hyperliquid';
        let displaySymbol = perpsMarketData.name;
        if (symbol.startsWith('xyz:')) {
          dex = 'xyz';
          displaySymbol = symbol.slice(4);
        }
        const balance = BigNumber(position?.position.szi ?? '0').abs();
        return {
          isTruelyResolved: typeof activeAssetData?.leverage.value === 'number',
          symbol: perpsMarketData.name,
          displaySymbol,
          pairNameForHypercore: '',
          universeName: perpsMarketData.name,
          hyperevmAddress: undefined,
          hyperevmDecimals: 0,
          imageUrl: `https://app.hyperliquid.xyz/coins/${perpsMarketData.name}.svg`,
          priceDecimals: 6 - perpsMarketData.szDecimals,
          sizeDecimals: perpsMarketData.szDecimals,
          hyperliquidWeiDecimals: 0,
          maxPriceSignificantFigures: 5,
          minOrderSizeInNativeForHyperliquid:
            perpsMarketData.szDecimals === 0
              ? '1'
              : `0.${'0'.repeat(perpsMarketData.szDecimals - 1)}1`,
          currentPriceInUSD: formatPerpsPrice(
            BigNumber(perpsMarketData.markPx || '0'),
            perpsMarketData.szDecimals,
            true,
          ),
          currentMarketCapInUSD: '1',
          address: perpsMarketData.name,
          chain: TokenChain.HyperPerps,
          availableBasePayTokens: [
            BaseToken.HyperliquidUSDC,
            BaseToken.HyperSpotUSDC,
          ],
          hyperliquidCoinIndex: perpsMarketData.coinIndex,
          hyperliquidCoinSymtemAddressIndex: perpsMarketData.coinIndex,
          hyperliquidMetaIndex: perpsMarketData.metaIndex,
          hyperliquidMarginTableId: perpsMarketData.marginTableId,
          minimumOrderSizeInNative:
            perpsMarketData.szDecimals === 0
              ? '1'
              : `0.${'0'.repeat(perpsMarketData.szDecimals - 1)}1`,
          hasPosition: !!position,
          positionSide:
            Number(position?.position.szi ?? '0') > 0
              ? TradeSide.Long
              : TradeSide.Short,
          balanceInNative: balance.toString(),
          balanceInUSD: balance
            .multipliedBy(perpsMarketData.markPx || '0')
            .toString(),
          tradableBalanceInNative: balance.toString(),
          tradableBalanceInUSD: balance
            .multipliedBy(perpsMarketData.markPx || '0')
            .toString(),
          withdrawableBalanceInNative: balance.toString(),
          withdrawableBalanceInUSD: balance
            .multipliedBy(perpsMarketData.markPx || '0')
            .toString(),
          maxLeverage: perpsMarketData.maxLeverage,
          leverage: activeAssetData?.leverage.value ?? 0,
          leverageType:
            activeAssetData?.leverage.type === 'isolated'
              ? LeverageType.ISOLATED
              : LeverageType.CROSS,
          availableLeverageTypes: perpsMarketData.onlyIsolated
            ? [LeverageType.ISOLATED]
            : [LeverageType.CROSS, LeverageType.ISOLATED],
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
          availablePricingMethods: [PricingMethod.Price],
          sellInitialsInNative: '',
          dex,
          tpslAvailable: true,
          tifAvailable: true,
          reduceOnlyAvailable: true,
          hyperTIFAvailable: (orderType) => {
            return [OrderType.LIMIT, OrderType.SCALE].includes(orderType);
          },
          validators: {
            price: (value) => {
              return checkPerpsPriceIsValid(
                value,
                perpsMarketData.szDecimals,
                true,
              );
            },
            size: (value) => {
              return checkPerpsSizeIsValid(value, perpsMarketData.szDecimals);
            },
          },
          isBaseToken: false,
          isSOL: false,
          isSolanaUSDC: false,
          isHype: false,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: false,
        } as const;
      }
      break;
    }
  }
}
