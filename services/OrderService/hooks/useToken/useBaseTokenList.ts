import { useEffect, useState } from 'react';
import {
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
  BASE_TOKEN_LIST,
  BASE_TOKEN_SOL,
  BASE_TOKEN_SOLANA_USDC,
} from './baseTokenList';
import { useMonitorActiveAssetData } from '../setup/useMonitorActiveAssetData';

export function useBaseTokenList(
  token: {
    symbol: string;
    chain: TokenChain;
  },
  tradeSide: TradeSide,
) {
  const [baseTokenList, setBaseTokenList] =
    useState<TokenView[]>(BASE_TOKEN_LIST);

  // const expectedBaseToken = useMemo(() => {
  //   switch (token.orderMethod) {
  //     case TokenChain.HyperPerps: {
  //       return baseTokenList.find(
  //         (t) => t.symbol === BaseToken.HyperliquidUSDC,
  //       )!;
  //     }
  //     case TokenChain.Solana: {
  //       return baseTokenList.find((t) => t.symbol === BaseToken.SOL)!;
  //     }
  //     case TokenChain.HyperEVM: {
  //       return baseTokenList.find((t) => t.symbol === BaseToken.HYPE)!;
  //     }
  //     case TokenChain.HyperCore: {
  //       return baseTokenList.find((t) => t.symbol === BaseToken.HyperSpotUSDC)!;
  //     }
  //     default: {
  //       return baseTokenList.find((t) => t.symbol === BaseToken.SOL)!;
  //     }
  //   }
  // }, [token.orderMethod, baseTokenList]);
  const { solToUsdc, hypeToUsdc } = useCoinPrice();
  const {
    solBalance,
    hyperUsdcBalance,
    hypeBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
  } = useBalance();
  const activeAssetData = useMonitorActiveAssetData({
    chain: token.chain,
    symbol: token.symbol,
  });

  useEffect(() => {
    let hyperliquidUSDCBalance = BigNumber(hyperUsdcBalance);
    if (activeAssetData && token.chain === TokenChain.HyperPerps) {
      hyperliquidUSDCBalance =
        tradeSide === TradeSide.Long
          ? BigNumber(activeAssetData.availableToTrade[0])
          : BigNumber(activeAssetData.availableToTrade[1]);
    }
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
      {
        ...BASE_TOKEN_HYPER_PERPS_USDC,
        isTruelyResolved: true,
        hasPosition: hyperliquidUSDCBalance.isGreaterThan(0),
        balanceInNative: hyperliquidUSDCBalance
          .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
        balanceInUSD: hyperliquidUSDCBalance.toString(),
        currentPriceInUSD: '1',
      },
      {
        ...BASE_TOKEN_HYPER_SPOT_USDC,
        isTruelyResolved: true,
        balanceInNative: hyperSpotBalance,
        balanceInUSD: hyperSpotBalance,
        currentPriceInUSD: '1',
        hasPosition: BigNumber(hyperSpotBalance).isGreaterThan(0),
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
    ];
    setBaseTokenList(newBaseTokenList);
  }, [
    activeAssetData,
    hypeBalance,
    hypeToUsdc,
    hyperSpotBalance,
    hyperUsdcBalance,
    solBalance,
    solToUsdc,
    solanaUsdcBalance,
    token.chain,
    tradeSide,
  ]);

  return baseTokenList;
}
