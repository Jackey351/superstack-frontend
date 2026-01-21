import {
  TradeSide,
  TokenChain,
  TokenView,
} from '@/services/OrderService/types';
import { useMonitorActiveAssetData } from '../../setup/useMonitorActiveAssetData';
import { useEffect, useMemo } from 'react';
import { useBalance } from '@/hooks/use-balance';
import { BASE_TOKEN_HYPER_PERPS_USDC } from './baseTokenList';
import { USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { fetchHyperliquidTradeAllowance } from '@/api/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { HyperPerpsTokenParams, TokenParams } from '../types';

export function useHyperPerps(params: {
  payToken: TokenParams;
  receiveToken: TokenParams;
  tradeSide: TradeSide;
}) {
  const tradingToken = (
    'baseToken' in params.payToken ? params.receiveToken : params.payToken
  ) as HyperPerpsTokenParams;
  const { wallet } = useActiveWallet();
  const activeAssetData = useMonitorActiveAssetData({
    chain: tradingToken.chain,
    symbol: tradingToken.symbol,
  });
  const { hyperUsdcBalance } = useBalance();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();

  const {
    data: hyperliquidTradeAllowance,
    refetch: refetchHyperliquidTradeAllowance,
  } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-trade-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset: tradingToken.symbol,
        isSpot: false,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidTradeAllowance(params),
    enabled:
      wallet?.accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!tradingToken.symbol,
    refetchInterval: 30000,
  });

  useEffect(() => {
    if (
      wallet?.accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!tradingToken.symbol
    ) {
      refetchHyperliquidTradeAllowance();
    }
  }, [
    hyperUsdcBalance,
    refetchHyperliquidTradeAllowance,
    tradingToken.symbol,
    wallet?.accountMode,
    wallet?.ethereumAddress,
    wallet?.userId,
  ]);

  return useMemo<TokenView>(() => {
    let hyperliquidUSDCBalance = BigNumber(hyperUsdcBalance);
    if (tradingToken.chain === TokenChain.HyperPerps) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: tradingToken.symbol,
        chain: tradingToken.chain,
        perpsPositions: [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData: hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (activeAssetData && tokenInfo?.collateralTokenIndex === 0) {
        hyperliquidUSDCBalance =
          params.tradeSide === TradeSide.Long
            ? BigNumber(activeAssetData.availableToTrade[0])
            : BigNumber(activeAssetData.availableToTrade[1]);
      }
    }

    const originalBalance = hyperliquidUSDCBalance;
    const finalBalance =
      wallet?.accountMode === AccountMode.Unified &&
      hyperliquidTradeAllowance !== undefined
        ? BigNumber.min(originalBalance, hyperliquidTradeAllowance.allowance)
        : originalBalance;

    return {
      ...BASE_TOKEN_HYPER_PERPS_USDC,
      isTruelyResolved: true,
      hasPosition: hyperliquidUSDCBalance.isGreaterThan(0),
      balanceInNative: finalBalance
        .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
        .toString(),
      balanceInUSD: finalBalance.toString(),
      currentPriceInUSD: '1',
    };
  }, [
    hyperUsdcBalance,
    tradingToken.chain,
    tradingToken.symbol,
    hyperliquidTradeAllowance,
    perpsMarketData,
    hyperCoreMarketData,
    activeAssetData,
    params.tradeSide,
    wallet?.accountMode,
  ]);
}
