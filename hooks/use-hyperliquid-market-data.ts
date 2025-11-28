import { HyperliquidContext } from '@/context/hyperliquid';
import { useContext, useMemo } from 'react';

export function useHyperliquidMarketData() {
  const { perpsMarketData, hyperCoreMarketData } =
    useContext(HyperliquidContext);

  const values = useMemo(() => {
    return {
      perpsMarketData,
      hyperCoreMarketData,
    };
  }, [perpsMarketData, hyperCoreMarketData]);

  return values;
}
