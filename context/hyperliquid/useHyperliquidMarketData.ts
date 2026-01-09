import { useQueryPerpDetail, useQueryPerpsData } from './useQueryPerpsData';
import { useHyperliquidSpotData } from './useHyperliquidSpotData';

export function useHyperliquidMarketData() {
  const { perpsData } = useQueryPerpsData();
  const { data: perpDetail } = useQueryPerpDetail();
  const { spotData: hyperCoreMarketData } = useHyperliquidSpotData();

  const perpsMarketData = perpsData.map((item) => ({
    ...item,
    detail: perpDetail?.[item.name] || undefined,
  }));

  return {
    perpsMarketData,
    hyperCoreMarketData,
  };
}
