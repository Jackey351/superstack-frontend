import { truthy } from '@/lib/utils';
import { hyperliquidService } from '@/services/hyperliquid';
import { VaultDetailsResponse } from '@nktkas/hyperliquid';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import pLimit from 'p-limit';
import { useMemo } from 'react';

type UserVaultDetailsKey = readonly [
  'hyper-user-vaults-details',
  {
    user: `0x${string}`;
    vaultAddress: `0x${string}`;
  },
];

const combineResults = (
  results: UseQueryResult<VaultDetailsResponse, Error>[],
) => {
  return {
    data: results?.map((result) => result.data)?.filter(truthy) || [],
    isLoading: results.some((result) => result.isLoading),
  };
};

export const useQueryUserVaultDetails = (
  userAddress?: string,
  ids?: string[],
  {
    enabled = true,
    concurrency = 5,
  }: { enabled?: boolean; concurrency?: number } = {},
) => {
  const limit = useMemo(() => pLimit(concurrency), [concurrency]);
  return useQueries({
    combine: combineResults,
    queries: (ids ?? []).map((id) => ({
      queryKey: [
        'hyper-user-vaults-details',
        {
          user: (userAddress ?? '0x') as `0x${string}`,
          vaultAddress: id as `0x${string}`,
        },
      ] as const,
      enabled: enabled && Boolean(userAddress),
      queryFn: ({ queryKey, signal }) => {
        return limit(() => {
          const [, params] = queryKey as UserVaultDetailsKey;
          return hyperliquidService.infoClient.vaultDetails(
            {
              user: params.user,
              vaultAddress: params.vaultAddress,
            },
            signal,
          );
        });
      },
    })),
  });
};
