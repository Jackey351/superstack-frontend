import { useQueryPerpDetail, useQueryPerpsData } from './useQueryPerpsData';
import { useQuerySpotData } from './useQuerySpotData';

export function useHyperliquidMarketData() {
  const { perpsData } = useQueryPerpsData();
  const { data: perpDetail } = useQueryPerpDetail();
  const { spotData: hyperCoreMarketData } = useQuerySpotData();

  const perpsMarketData = perpsData.map((item) => ({
    ...item,
    detail: perpDetail?.[item.name] || undefined,
  }));

  return {
    perpsMarketData,
    hyperCoreMarketData,
  };
}
