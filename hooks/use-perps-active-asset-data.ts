import { useContext } from 'react';
import { HyperliquidContext } from '@/context/hyperliquid';

export function usePerpsActiveAssetData() {
  const { activeAssetDataMap, subscribeToActiveAssetData } =
    useContext(HyperliquidContext);

  return { activeAssetDataMap, subscribeToActiveAssetData };
}
