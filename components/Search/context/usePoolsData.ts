import { searchSpotsData } from '@/api/markets';
import { useQuery } from '@tanstack/react-query';

export function usePoolsData(limit: number = 100) {
  const {
    data: poolsData,
    isLoading: isLoadingPoolsData,
    error: errorPoolsData,
  } = useQuery({
    queryKey: ['spot-search', {}],
    queryFn: ({ queryKey: [, params] }) => searchSpotsData(params),
  });

  return {
    poolsData: (poolsData?.pools ?? []).slice(0, limit),
    isLoadingPoolsData,
    errorPoolsData,
  };
}
