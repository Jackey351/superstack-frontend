import { useQuery } from '@tanstack/react-query';
import { getAssetsByIds } from '@/api/crossMargin';

export const useQueryAssetsByIds = ({
  accountId,
  enabled = true,
}: {
  accountId: string | undefined;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: [
      'cross-margin-assets-by-ids',
      { account_ids: [accountId ?? ''] },
    ],
    queryFn: () => getAssetsByIds({ account_ids: [accountId!] }),
    enabled: enabled && !!accountId,
  });
};
