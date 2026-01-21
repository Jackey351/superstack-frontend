import { TokenChain, TokenView } from '@/services/OrderService/types';
import { useEffect, useMemo } from 'react';
import { useBalance } from '@/hooks/use-balance';
import { BASE_TOKEN_HYPER_SPOT_USDC } from './baseTokenList';
import { USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { fetchHyperliquidTradeAllowance } from '@/api/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { HyperCoreTokenParams, TokenParams } from '../types';

export function useHyperSpot(params: {
  payToken: TokenParams;
  receiveToken: TokenParams;
}) {
  const tradingToken = (
    'baseToken' in params.payToken ? params.receiveToken : params.payToken
  ) as HyperCoreTokenParams;
  const { wallet } = useActiveWallet();
  const { hyperSpotBalance } = useBalance();
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  const tokenInfo = useMemo(() => {
    if (tradingToken.chain !== TokenChain.HyperCore) {
      return undefined;
    }
    return getHyperliquidCoinInfo({
      pairName: tradingToken.pairName,
      universeName: tradingToken.universeName,
      chain: tradingToken.chain,
      hyperCoreMarketData,
      spotBalances: [],
    });
  }, [
    tradingToken.chain,
    tradingToken.pairName,
    tradingToken.universeName,
    hyperCoreMarketData,
  ]);

  const {
    data: hyperliquidTradeAllowance,
    refetch: refetchHyperliquidTradeAllowance,
  } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-trade-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset: String(tokenInfo?.hyperliquidCoinIndex ?? 0),
        isSpot: true,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidTradeAllowance(params),
    enabled:
      wallet?.accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!tokenInfo &&
      tokenInfo.hyperliquidCoinIndex > 0,
    refetchInterval: 30000,
  });

  useEffect(() => {
    if (
      wallet?.accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!tokenInfo &&
      tokenInfo.hyperliquidCoinIndex > 0
    ) {
      refetchHyperliquidTradeAllowance();
    }
  }, [
    hyperSpotBalance,
    refetchHyperliquidTradeAllowance,
    tokenInfo,
    wallet?.accountMode,
    wallet?.ethereumAddress,
    wallet?.userId,
  ]);

  return useMemo<TokenView>(() => {
    const originalBalance = BigNumber(hyperSpotBalance);
    const finalBalance =
      wallet?.accountMode === AccountMode.Unified &&
      hyperliquidTradeAllowance !== undefined
        ? BigNumber.min(originalBalance, hyperliquidTradeAllowance.allowance)
        : originalBalance;

    return {
      ...BASE_TOKEN_HYPER_SPOT_USDC,
      isTruelyResolved: true,
      hasPosition: finalBalance.isGreaterThan(0),
      balanceInNative: finalBalance
        .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
        .toString(),
      balanceInUSD: finalBalance.toString(),
      currentPriceInUSD: '1',
    };
  }, [wallet?.accountMode, hyperSpotBalance, hyperliquidTradeAllowance]);
}
