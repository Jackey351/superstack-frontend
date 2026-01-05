import { fetchSpotsData, FilterPeriod, SpotData } from '@/api/markets';
import {
  useQuery,
  useQueryClient,
  UseQueryResult,
} from '@tanstack/react-query';

export const initialQueryLimit = 20;
export const fullQueryLimit = 300;

export const useSpotInitialQuery = (
  chain: 'hypercore' | 'solana',
  enabled: boolean = true,
) => {
  const queryClient = useQueryClient();
  useQuerySpotData(
    {
      limit: initialQueryLimit,
      time: FilterPeriod.H24,
      chain,
    },
    {
      enabled,
      refetchInterval: () => {
        const state = queryClient.getQueryState([
          'spot-markets-data',
          {
            limit: fullQueryLimit,
            time: FilterPeriod.H24,
            chain,
          },
        ]);

        if (state?.status === 'success') {
          return false;
        }

        // 10 minutes refetch
        return 10 * 60 * 1000;
      },
    },
  );
};

export const useQuerySpotData = (
  {
    limit,
    time,
    chain,
    category,
  }: {
    limit?: number;
    time?: FilterPeriod;
    chain?: string;
    category?: string;
  },
  {
    enabled,
    initialData,
    refetchInterval,
  }: {
    enabled?: boolean;
    initialData?: SpotData[] | (() => SpotData[]);
    refetchInterval?: number | (() => number | false) | false;
  } = {},
): UseQueryResult<SpotData[], Error> => {
  return useQuery({
    queryKey: [
      'spot-markets-data',
      {
        limit,
        time,
        chain,
        category,
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchSpotsData(params),
    enabled,
    initialData,
    refetchInterval,
  });
};
