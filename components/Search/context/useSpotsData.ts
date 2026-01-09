import { FilterPeriod, SearchSpotData, SpotData } from '@/api/markets';
import {
  fullQueryLimit,
  initialQueryLimit,
  useQuerySpotData,
} from '../hooks/useQuerySpotData';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

export function useSpotsData({
  limit = fullQueryLimit,
  chain,
  enabled = true,
  category,
}: {
  limit?: number;
  chain?: string;
  enabled?: boolean;
  category?: string;
}) {
  const queryClient = useQueryClient();
  const {
    data: spotsDataRes,
    isLoading: isLoadingSpotsData,
    error: errorSpotsData,
  } = useQuerySpotData(
    {
      limit,
      time: FilterPeriod.H24,
      chain,
      category,
    },
    {
      initialData: () => {
        const data = queryClient.getQueryData([
          'spot-markets-data',
          {
            limit: initialQueryLimit,
            time: FilterPeriod.H24,
            chain,
            category,
          },
        ]) as SpotData[];
        return data;
      },
      enabled: !!chain && enabled,
    },
  );
  const spotsData = useMemo<SearchSpotData[]>(() => {
    return (spotsDataRes || []).map((item) => ({
      ...item,
      tokenMint: item.tokenMint,
      name: item.name,
      pairName: item.pairName,
      symbol: item.symbol,
      imageUrl: item.imageUrl,
      chain: item.chain,
      twitter: item.twitter ?? '',
      telegram: item.telegram ?? '',
      website: item.website ?? '',
      price: item.priceUsd,
      marketCap: item.marketCapUsd,
      marketCapChange: item.marketCapChange,
      liquidity: item.liquidityUsd,
      liquidityChange: item.liquidityChange,
      priceChange24h: item.priceChange,
      volume24h: item.volumeUsd,
      volumeChange: item.volumeChange,
      categories: item.categories,
    }));
  }, [spotsDataRes]);

  return {
    spotsData,
    isLoadingSpotsData,
    errorSpotsData,
  };
}
