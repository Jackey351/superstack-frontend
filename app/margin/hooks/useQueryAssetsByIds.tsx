import { useQuery } from '@tanstack/react-query';
import { getAssetsByIds } from '@/api/crossMargin';

export const useQueryAssetsByIds = ({
  accountId,
  enabled = true,
  refetchInterval = 30_000,
}: {
  accountId: string | undefined;
  enabled?: boolean;
  refetchInterval?: number;
}) => {
  return useQuery({
    queryKey: [
      'cross-margin-assets-by-ids',
      { account_ids: [accountId ?? ''] },
    ],
    queryFn: () => getAssetsByIds({ account_ids: [accountId!] }),
    enabled: enabled && !!accountId,
    refetchInterval,
  });
};
