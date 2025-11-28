import { useContext, useMemo } from 'react';
import { HyperliquidContext } from '@/context/hyperliquid';

export function useHyperliquidAccountInfo() {
  const { hyperliquidAccountInfo, hyperliquidUserData, perpsFee, spotFee } =
    useContext(HyperliquidContext);
  const values = useMemo(() => {
    return {
      hyperliquidAccountInfo,
      hyperliquidUserData,
      perpsFee,
      spotFee,
    };
  }, [hyperliquidAccountInfo, hyperliquidUserData, perpsFee, spotFee]);

  return values;
}
