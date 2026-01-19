import { useQuery } from '@tanstack/react-query';
import { getAccountByIds } from '@/api/crossMargin';

export const useQueryAccountByIds = ({
  accountIds,
  enabled = true,
  refetchInterval = 30_000,
}: {
  accountIds: string[];
  enabled?: boolean;
  refetchInterval?: number;
}) => {
  return useQuery({
    queryKey: ['cross-margin-accounts-by-ids', { account_ids: accountIds }],
    queryFn: () => getAccountByIds({ account_ids: accountIds }),
    enabled: enabled && accountIds.length > 0,
    refetchInterval,
  });
};
