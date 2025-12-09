import VaultBaseCard from '../../components/VaultBaseCard';
import { ComponentProps, useMemo } from 'react';
import { useHyperbeatData } from './useHyperbeatData';
import { useHyperliquidData } from './useHyperliquidData';
import { IS_PROD_ENV, IS_PROD_UAT_ENV } from '@/constants';
import { useLighterData } from './useLighterData';

export interface BaseVaultsData extends ComponentProps<typeof VaultBaseCard> {
  positionInUSD: number;
}

export function useBaseVaultsData() {
  const { hyperliquidStakingAndHLPData, hyperliquidUserVaultsData } =
    useHyperliquidData();
  const hyperbeatData = useHyperbeatData();
  const lighterData = useLighterData();

  return useMemo<{
    baseVaultsData: Array<BaseVaultsData>;
    hyperliquidStakingAndHLPData: Array<BaseVaultsData>;
    hyperliquidUserVaultsData: BaseVaultsData;
  }>(() => {
    return {
      baseVaultsData: [
        ...hyperliquidStakingAndHLPData,
        ...(!IS_PROD_UAT_ENV ? lighterData.lighterProtocol.data : []),
        hyperliquidUserVaultsData,
        ...(!IS_PROD_UAT_ENV ? [lighterData.lighterUser.data] : []),
        ...(!IS_PROD_ENV ? hyperbeatData : []),
      ],
      hyperliquidStakingAndHLPData,
      hyperliquidUserVaultsData,
    };
  }, [
    hyperliquidStakingAndHLPData,
    lighterData,
    hyperliquidUserVaultsData,
    hyperbeatData,
  ]);
}
