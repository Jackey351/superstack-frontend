import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  TokenChain,
  TokenView,
  TradeSide,
} from '@/services/OrderService/types';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { isEqual } from 'lodash-es';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { initialOrderServiceContext } from '@/services/OrderService/context';
import { createSolanaToken } from './createSolanaToken';
import { createHyperEVMToken } from './createHyperEVMToken';
import {
  HyperPerpsTokenParams,
  LighterPerpsTokenParams,
  TokenParams,
} from './types';
import { useMonitorActiveAssetData } from '../setup/useMonitorActiveAssetData';
import { useBaseTokenList } from './baseToken';
import { useLighter } from '@/services/lighter';
import { getLighterCoinInfo } from '../../utils/getLighterCoinInfo';

export function useToken(params: {
  payToken: TokenParams;
  receiveToken: TokenParams;
  tradeSide: TradeSide;
}) {
  const [payToken, setPayToken] = useState<TokenView>(
    initialOrderServiceContext.payToken,
  );
  const [receiveToken, setReceiveToken] = useState<TokenView>(
    initialOrderServiceContext.receiveToken,
  );
  const baseTokenList = useBaseTokenList(
    (() => {
      if (
        !('baseToken' in params.payToken) &&
        [TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
          params.payToken.chain,
        )
      ) {
        return params.payToken as
          | HyperPerpsTokenParams
          | LighterPerpsTokenParams;
      }
      if (
        !('baseToken' in params.receiveToken) &&
        [TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
          params.receiveToken.chain,
        )
      ) {
        return params.receiveToken as
          | HyperPerpsTokenParams
          | LighterPerpsTokenParams;
      }
      return {
        symbol: '',
        chain: TokenChain.Solana,
      };
    })(),

    params.tradeSide,
  );

  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData, perpsMarketData: perpsMarketDataList } =
    useHyperliquidMarketData();
  const payTokenActiveAssetData = useMonitorActiveAssetData({
    chain:
      'baseToken' in params.payToken
        ? TokenChain.Solana
        : params.payToken.chain,
    symbol: (params.payToken as HyperPerpsTokenParams).symbol,
  });
  const receiveTokenActiveAssetData = useMonitorActiveAssetData({
    chain:
      'baseToken' in params.receiveToken
        ? TokenChain.Solana
        : params.receiveToken.chain,
    symbol: (params.receiveToken as HyperPerpsTokenParams).symbol,
  });
  const lighterState = useLighter();

  const getToken = useCallback(
    (tokenParams: TokenParams, isPayToken: boolean) => {
      if ('baseToken' in tokenParams) {
        const baseToken = baseTokenList.find(
          (t) => t.id === tokenParams.baseToken,
        );
        if (!baseToken) {
          throw new Error(`Base token ${tokenParams.baseToken} not found`);
        }
        return baseToken;
      }
      switch (tokenParams.chain) {
        case TokenChain.Solana: {
          return createSolanaToken(tokenParams);
        }
        case TokenChain.HyperEVM: {
          return createHyperEVMToken(tokenParams);
        }
        case TokenChain.HyperCore: {
          return getHyperliquidCoinInfo({
            pairName: tokenParams.pairName,
            universeName: tokenParams.universeName,
            chain: TokenChain.HyperCore,
            hyperCoreMarketData,
            spotBalances: hyperliquidUserData?.spotBalances ?? [],
          });
        }
        case TokenChain.HyperPerps: {
          return getHyperliquidCoinInfo({
            symbol: tokenParams.symbol,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList,
            hyperCoreMarketData,
            activeAssetData: isPayToken
              ? payTokenActiveAssetData
              : receiveTokenActiveAssetData,
          });
        }
        case TokenChain.LighterPerps: {
          return getLighterCoinInfo({
            symbol: tokenParams.symbol,
            chain: TokenChain.LighterPerps,
            perpsMarketsStats: lighterState.perpsMarketsStats,
            perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
            accountData: lighterState.accounts?.[lighterState.accountIndex],
          });
        }
        default: {
          return undefined;
        }
      }
    },
    [
      baseTokenList,
      hyperCoreMarketData,
      hyperliquidUserData?.spotBalances,
      hyperliquidUserData?.perpsPositions,
      perpsMarketDataList,
      payTokenActiveAssetData,
      receiveTokenActiveAssetData,
      lighterState,
    ],
  );

  useEffect(() => {
    setPayToken((prev) => {
      const newToken = getToken(params.payToken, true);
      if (!newToken || isEqual(prev, newToken)) {
        return prev;
      }
      return newToken;
    });
  }, [getToken, params.payToken]);
  useEffect(() => {
    setReceiveToken((prev) => {
      const newToken = getToken(params.receiveToken, false);
      if (!newToken || isEqual(prev, newToken)) {
        return prev;
      }
      return newToken;
    });
  }, [getToken, params.receiveToken]);

  return useMemo(() => {
    return {
      payToken,
      receiveToken,
      baseTokenList,
    };
  }, [baseTokenList, payToken, receiveToken]);
}
