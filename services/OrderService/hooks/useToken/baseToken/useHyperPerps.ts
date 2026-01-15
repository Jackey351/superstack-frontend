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
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { useCrossMargin } from '@/context/crossMargin';
import { fetchHyperliquidTradeAllowance } from '@/api/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';

export function useHyperPerps(
  token: {
    symbol: string;
    chain: TokenChain;
  },
  tradeSide: TradeSide,
) {
  const { wallet } = useActiveWallet();
  const { accountMode } = useCrossMargin();
  const activeAssetData = useMonitorActiveAssetData({
    chain: token.chain,
    symbol: token.symbol,
  });
  const { hyperUsdcBalance } = useBalance();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();

  const { data: hyperliquidTradeAllowance } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-trade-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset: token.symbol,
        isSpot: false,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidTradeAllowance(params),
    enabled:
      accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress,
    refetchInterval: 30000,
  });

  return useMemo<TokenView>(() => {
    let hyperliquidUSDCBalance = BigNumber(hyperUsdcBalance);
    if (token.chain === TokenChain.HyperPerps) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: token.symbol,
        chain: token.chain,
        perpsPositions: [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData: hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (activeAssetData && tokenInfo?.collateralTokenIndex === 0) {
        hyperliquidUSDCBalance =
          tradeSide === TradeSide.Long
            ? BigNumber(activeAssetData.availableToTrade[0])
            : BigNumber(activeAssetData.availableToTrade[1]);
      }
    }

    const originalBalance = hyperliquidUSDCBalance;
    // const finalBalance = BigNumber.min(
    //   originalBalance,
    //   hyperliquidTradeAllowance?.allowance ?? 0,
    // );

    return {
      ...BASE_TOKEN_HYPER_PERPS_USDC,
      isTruelyResolved: true,
      hasPosition: hyperliquidUSDCBalance.isGreaterThan(0),
      balanceInNative: originalBalance
        .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
        .toString(),
      balanceInUSD: originalBalance.toString(),
      currentPriceInUSD: '1',
    };
  }, [
    hyperUsdcBalance,
    token.chain,
    token.symbol,
    hyperliquidTradeAllowance?.allowance,
    perpsMarketData,
    hyperCoreMarketData,
    activeAssetData,
    tradeSide,
  ]);
}
