import {
  TradeSide,
  TokenChain,
  TokenView,
} from '@/services/OrderService/types';
import { useMonitorActiveAssetData } from '../../setup/useMonitorActiveAssetData';
import { useMemo } from 'react';
import { useBalance } from '@/hooks/use-balance';
import { BASE_TOKEN_HYPER_PERPS_USDC } from './baseTokenList';
import { USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';

export function useHyperPerps(
  token: {
    symbol: string;
    chain: TokenChain;
  },
  tradeSide: TradeSide,
) {
  const activeAssetData = useMonitorActiveAssetData({
    chain: token.chain,
    symbol: token.symbol,
  });
  const { hyperUsdcBalance } = useBalance();

  return useMemo<TokenView>(() => {
    let hyperliquidUSDCBalance = BigNumber(hyperUsdcBalance);
    if (activeAssetData && token.chain === TokenChain.HyperPerps) {
      hyperliquidUSDCBalance =
        tradeSide === TradeSide.Long
          ? BigNumber(activeAssetData.availableToTrade[0])
          : BigNumber(activeAssetData.availableToTrade[1]);
    }
    return {
      ...BASE_TOKEN_HYPER_PERPS_USDC,
      isTruelyResolved: true,
      hasPosition: hyperliquidUSDCBalance.isGreaterThan(0),
      balanceInNative: hyperliquidUSDCBalance
        .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
        .toString(),
      balanceInUSD: hyperliquidUSDCBalance.toString(),
      currentPriceInUSD: '1',
    };
  }, [activeAssetData, tradeSide, hyperUsdcBalance, token.chain]);
}
