import { BASE_TOKEN_LIGHTER_PERPS_USDC } from './baseTokenList';
import { TokenChain } from '@/services/OrderService/types';
import { TradeSide } from '@/services/OrderService/types';
import { useMemo } from 'react';
import { TokenView } from '@/services/OrderService/types';
import { LighterMarginMode, useLighter } from '@/services/lighter';
import {
  calculateLighterAvailableToTrade,
  calculateLighterIsolatedCollateral,
  calculateLighterCrossUnrealizedPnl,
  calculateLighterTotalAccountValue,
  calculateLighterCrossInitialMarginReq,
  calculateLighterOrderMarginMarkPrices,
} from '@/services/OrderService/utils/calculateLighterAvailableToTrade';
import { pickBy } from 'lodash-es';
import { USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';

export function useLighterPerps(
  token: {
    symbol: string;
    chain: TokenChain;
  },
  tradeSide: TradeSide,
) {
  const lighterState = useLighter();

  return useMemo<TokenView>(() => {
    let balance = BigNumber(0);
    const meta = Object.values(lighterState.perpsOrderBookMetas).find(
      (meta) => meta?.symbol === token.symbol,
    );
    if (meta) {
      balance = BigNumber(
        calculateLighterAvailableToTrade(
          lighterState.perpsOrderBookMetas,
          calculateLighterOrderMarginMarkPrices(
            lighterState.accounts[lighterState.accountIndex]?.activeOrders ??
              {},
            lighterState.accounts[lighterState.accountIndex]?.positions ?? {},
            meta.market_id,
            lighterState.perpsMarketsStats,
          ),
          lighterState.accounts[lighterState.accountIndex]?.positions ?? {},
          lighterState.accounts[lighterState.accountIndex]?.activeOrders ?? {},
          calculateLighterTotalAccountValue(
            lighterState.accounts[lighterState.accountIndex]?.portfolioStats
              ?.collateral ?? null,
            calculateLighterIsolatedCollateral(
              pickBy(
                lighterState.accounts?.[lighterState.accountIndex]?.positions ??
                  {},
                (position) => position.margin_mode !== LighterMarginMode.CROSS,
              ),
            ),
            calculateLighterCrossUnrealizedPnl(
              pickBy(
                lighterState.accounts?.[lighterState.accountIndex]?.positions ??
                  {},
                (position) => position.margin_mode === LighterMarginMode.CROSS,
              ),
              Object.fromEntries(
                Object.entries(lighterState.perpsMarketsStats).map(
                  ([key, value]) => [key, value.mark_price],
                ),
              ),
            ),
          ),
          calculateLighterCrossInitialMarginReq(
            pickBy(
              lighterState.accounts?.[lighterState.accountIndex]?.positions ??
                {},
              (position) => position.margin_mode === LighterMarginMode.CROSS,
            ),
            Object.fromEntries(
              Object.entries(lighterState.perpsMarketsStats).map(
                ([key, value]) => [key, value.mark_price],
              ),
            ),
          ),
          meta.market_id,
          tradeSide === TradeSide.Short,
        ) ?? 0,
      );
    }

    return {
      ...BASE_TOKEN_LIGHTER_PERPS_USDC,
      isTruelyResolved: true,
      hasPosition: balance.isGreaterThan(0),
      balanceInNative: balance
        .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
        .toString(),
      balanceInUSD: balance.toString(),
      currentPriceInUSD: '1',
    };
  }, [
    lighterState.accountIndex,
    lighterState.accounts,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    token.symbol,
    tradeSide,
  ]);
}
