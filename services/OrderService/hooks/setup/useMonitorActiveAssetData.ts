import { useEffect } from 'react';
import { BaseToken, TokenChain } from '../../types';
import { usePerpsActiveAssetData } from '@/hooks/use-perps-active-asset-data';

export function useMonitorActiveAssetData(params: {
  chain: TokenChain;
  symbol: string;
}) {
  let symbol = '';
  if (params.chain === TokenChain.HyperPerps) {
    symbol = params.symbol;
  }
  const { activeAssetDataMap, subscribeToActiveAssetData } =
    usePerpsActiveAssetData();

  useEffect(() => {
    if (
      params.chain === TokenChain.HyperPerps &&
      symbol !== BaseToken.HyperliquidUSDC
    ) {
      const unsub = subscribeToActiveAssetData(symbol);
      return () => {
        unsub?.();
      };
    }
  }, [params.chain, symbol, subscribeToActiveAssetData]);

  return activeAssetDataMap[symbol];
}
