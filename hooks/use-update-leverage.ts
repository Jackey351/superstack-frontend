import { HyperliquidContext } from '@/context/hyperliquid';
import { useContext } from 'react';

export function useUpdateLeverage() {
  const {
    updateLeverage,
    isUpdatingLeverage,
    isCommittingLeverage,
    setIsUpdatingLeverage,
  } = useContext(HyperliquidContext);

  return {
    updateLeverage,
    isUpdatingLeverage,
    isCommittingLeverage,
    setIsUpdatingLeverage,
  };
}
