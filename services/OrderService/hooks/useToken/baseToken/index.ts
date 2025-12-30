import { useEffect, useState } from 'react';
import {
  BaseToken,
  TokenChain,
  TokenView,
  TradeSide,
} from '@/services/OrderService/types';
import { HYPE_DECIMALS, SOL_DECIMALS, USD_DECIMALS } from '@/constants';
import { useBalance } from '@/hooks/use-balance';
import { useCoinPrice } from '@/hooks/use-coin-price';
import BigNumber from 'bignumber.js';
import {
  BASE_TOKEN_HYPE,
  BASE_TOKEN_HYPER_PERPS_USDC,
  BASE_TOKEN_HYPER_SPOT_USDC,
  BASE_TOKEN_HYPER_SPOT_USDE,
  BASE_TOKEN_HYPER_SPOT_USDH,
  BASE_TOKEN_LIST,
  BASE_TOKEN_SOL,
  BASE_TOKEN_SOLANA_USDC,
  BASE_TOKEN_LIGHTER_PERPS_USDC,
  BASE_TOKEN_PLACEHOLDER,
} from './baseTokenList';
import { useHyperPerps } from './useHyperPerps';
import { useLighterPerps } from './useLighterPerps';
import { usePositions } from '@/hooks/use-positions';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { truthy } from '@/lib/utils';
import { isEqual } from 'lodash-es';

export function useBaseTokenList(
  token: {
    symbol: string;
    chain: TokenChain;
  },
  tradeSide: TradeSide,
) {
  const [baseTokenList, setBaseTokenList] =
    useState<TokenView[]>(BASE_TOKEN_LIST);

  const { solToUsdc, hypeToUsdc } = useCoinPrice();
  const {
    solBalance,
    hyperUsdcBalance,
    hypeBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
  } = useBalance();
  const { hypercorePositionsData } = usePositions();
  const hyperPerps = useHyperPerps(token, tradeSide);
  const lighterPerps = useLighterPerps(token, tradeSide);
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  useEffect(() => {
    const hyperSpotUSDE = getHyperliquidCoinInfo({
      pairName: 'USDE_USDC',
      hyperCoreMarketData,
      chain: TokenChain.HyperCore,
      spotBalances: hypercorePositionsData,
    });
    const hyperSpotUSDH = getHyperliquidCoinInfo({
      pairName: 'USDH_USDC',
      hyperCoreMarketData,
      chain: TokenChain.HyperCore,
      spotBalances: hypercorePositionsData,
    });
    const newBaseTokenList = [
      {
        ...BASE_TOKEN_SOL,
        isTruelyResolved: true,
        hasPosition: BigNumber(solBalance).isGreaterThan(0),
        balanceInNative: BigNumber(solBalance)
          .decimalPlaces(SOL_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
        balanceInUSD: BigNumber(solBalance).times(solToUsdc).toString(),
        currentPriceInUSD: solToUsdc,
      },
      { ...BASE_TOKEN_HYPER_PERPS_USDC, ...hyperPerps },
      {
        ...BASE_TOKEN_HYPER_SPOT_USDC,
        isTruelyResolved: true,
        balanceInNative: hyperSpotBalance,
        balanceInUSD: hyperSpotBalance,
        currentPriceInUSD: '1',
        hasPosition: BigNumber(hyperSpotBalance).isGreaterThan(0),
      },
      {
        ...BASE_TOKEN_HYPER_SPOT_USDE,
        ...hyperSpotUSDE,
        id: BaseToken.HyperSpotUSDE,
      },
      {
        ...BASE_TOKEN_HYPER_SPOT_USDH,
        ...hyperSpotUSDH,
        id: BaseToken.HyperSpotUSDH,
      },
      {
        ...BASE_TOKEN_SOLANA_USDC,
        isTruelyResolved: true,
        balanceInNative: BigNumber(solanaUsdcBalance)
          .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
        balanceInUSD: solanaUsdcBalance.toString(),
        currentPriceInUSD: '1',
        hasPosition: BigNumber(solanaUsdcBalance).isGreaterThan(0),
      },
      {
        ...BASE_TOKEN_HYPE,
        isTruelyResolved: true,
        balanceInNative: BigNumber(hypeBalance)
          .decimalPlaces(HYPE_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
        balanceInUSD: BigNumber(hypeBalance).times(hypeToUsdc).toString(),
        hasPosition: BigNumber(hypeBalance).isGreaterThan(0),
        currentPriceInUSD: hypeToUsdc,
      },
      { ...BASE_TOKEN_LIGHTER_PERPS_USDC, ...lighterPerps },
      BASE_TOKEN_PLACEHOLDER,
    ].filter(truthy);
    setBaseTokenList((prev) => {
      if (isEqual(prev, newBaseTokenList)) {
        return prev;
      }
      return newBaseTokenList;
    });
  }, [
    hyperPerps,
    hypeBalance,
    hypeToUsdc,
    hyperSpotBalance,
    hyperUsdcBalance,
    solBalance,
    solToUsdc,
    solanaUsdcBalance,
    token.chain,
    tradeSide,
    lighterPerps,
    hypercorePositionsData,
    hyperCoreMarketData,
  ]);

  return baseTokenList;
}
