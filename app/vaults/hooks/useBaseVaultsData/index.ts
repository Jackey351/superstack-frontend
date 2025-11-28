import VaultBaseCard from '../../components/VaultBaseCard';
import { ComponentProps, useMemo } from 'react';
import { useHyperbeatData } from './useHyperbeatData';
import { useHyperliquidData } from './useHyperliquidData';
import { IS_PROD_ENV } from '@/constants';

export interface BaseVaultsData extends ComponentProps<typeof VaultBaseCard> {
  positionInUSD: number;
}

export function useBaseVaultsData() {
  const { hyperliquidStakingAndHLPData, hyperliquidUserVaultsData } =
    useHyperliquidData();
  const hyperbeatData = useHyperbeatData();

  return useMemo<{
    baseVaultsData: Array<BaseVaultsData>;
    hyperliquidStakingAndHLPData: Array<BaseVaultsData>;
    hyperliquidUserVaultsData: BaseVaultsData;
  }>(() => {
    return {
      baseVaultsData: [
        ...hyperliquidStakingAndHLPData,
        hyperliquidUserVaultsData,
        ...(!IS_PROD_ENV ? hyperbeatData : []),
      ],
      hyperliquidStakingAndHLPData,
      hyperliquidUserVaultsData,
    };
  }, [hyperliquidStakingAndHLPData, hyperbeatData, hyperliquidUserVaultsData]);
}
