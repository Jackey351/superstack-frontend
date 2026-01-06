import {
  UpdateLeverageParameters,
  ActiveAssetDataWsEvent,
  WebData2Response,
} from '@nktkas/hyperliquid';
import { createContext, FC, useMemo } from 'react';
import { PerpData } from './useQueryPerpsData';
import { useHyperliquidAccountInfo } from './useHyperliquidAccountInfo';
import { useHyperliquidMarketData } from './useHyperliquidMarketData';
import { useActiveAssetDataMap } from './useActiveAssetDataMap';
import { useUpdateLeverage } from './useUpdateLeverage';
import { useHyperliquidFee } from './fee';
import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { HyperCoreMarketData } from './useHyperliquidSpotData';
import { useCheckDexAbstractionEnabled } from './useCheckDexAbstractionEnabled';

export const HyperliquidContext = createContext<{
  hyperliquidAccountInfo: WebData2Response['clearinghouseState'] | null;
  hyperliquidUserData: HyperliquidUserData | null;
  perpsMarketData: PerpData[];
  hyperCoreMarketData: HyperCoreMarketData;
  activeAssetDataMap: Record<string, ActiveAssetDataWsEvent>;
  perpsFee: {
    isLoading: boolean;
    stakingDiscountInPercentage: number;
    d14VolumeInUSD: number;
    maker: number;
    taker: number;
    hlMaker: number;
    hlTaker: number;
  };
  spotFee: {
    isLoading: boolean;
    stakingDiscountInPercentage: number;
    d14VolumeInUSD: number;
    maker: number;
    hlMaker: number;
    hlTaker: number;
    taker: number;
  };
  subscribeToActiveAssetData: (
    tokenId: string | undefined | null,
  ) => (() => void) | undefined;
  updateLeverage: (
    params: UpdateLeverageParameters & { symbol: string },
    config?: {
      shouldShowSuccessToast?: boolean;
      shouldShowErrorToast?: boolean;
      marginErrorMessage?: boolean;
    },
  ) => Promise<void>;
  isUpdatingLeverage: boolean;
  isCommittingLeverage: boolean;
  setIsUpdatingLeverage: (isUpdatingLeverage: boolean) => void;
}>({
  hyperliquidUserData: null,
  hyperliquidAccountInfo: null,
  perpsMarketData: [],
  hyperCoreMarketData: { universe: [], tokens: [], assetCtxs: [] },
  activeAssetDataMap: {},
  perpsFee: {
    isLoading: false,
    stakingDiscountInPercentage: 0,
    d14VolumeInUSD: 0,
    maker: 0,
    taker: 0,
    hlMaker: 0,
    hlTaker: 0,
  },
  spotFee: {
    isLoading: false,
    stakingDiscountInPercentage: 0,
    d14VolumeInUSD: 0,
    maker: 0,
    taker: 0,
    hlMaker: 0,
    hlTaker: 0,
  },
  subscribeToActiveAssetData: () => () => {},
  updateLeverage: () => Promise.resolve(),
  isUpdatingLeverage: false,
  isCommittingLeverage: false,
  setIsUpdatingLeverage: () => {},
});

export const HyperliquidProvider: FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { hyperliquidAccountInfo, hyperliquidUserData } =
    useHyperliquidAccountInfo();
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const { activeAssetDataMap, subscribeToActiveAssetData } =
    useActiveAssetDataMap();
  const { perpsFee, spotFee } = useHyperliquidFee();
  const {
    updateLeverage,
    isUpdatingLeverage,
    isCommittingLeverage,
    setIsUpdatingLeverage,
  } = useUpdateLeverage();

  useCheckDexAbstractionEnabled();

  const values = useMemo(() => {
    return {
      hyperliquidAccountInfo,
      hyperliquidUserData,
      perpsMarketData,
      hyperCoreMarketData,
      activeAssetDataMap,
      subscribeToActiveAssetData,
      updateLeverage,
      isUpdatingLeverage,
      isCommittingLeverage,
      setIsUpdatingLeverage,
      perpsFee,
      spotFee,
    };
  }, [
    hyperliquidAccountInfo,
    hyperliquidUserData,
    perpsMarketData,
    hyperCoreMarketData,
    activeAssetDataMap,
    subscribeToActiveAssetData,
    updateLeverage,
    isUpdatingLeverage,
    isCommittingLeverage,
    setIsUpdatingLeverage,
    perpsFee,
    spotFee,
  ]);

  return (
    <HyperliquidContext.Provider value={values}>
      {children}
    </HyperliquidContext.Provider>
  );
};
